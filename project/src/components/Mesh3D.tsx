import { useEffect, useRef } from 'react';

type Node3D = {
  x: number; y: number; z: number;
  type: 'phc' | 'warehouse' | 'drug';
  label: string;
  risk: number; // 0..1, drives color
  pulse: number;
};

type Edge = { a: number; b: number; flow: number };

type Props = {
  className?: string;
};

const NODE_COUNT = 42;
const LINK_DISTANCE = 150;

function buildGraph(): { nodes: Node3D[]; edges: Edge[] } {
  const nodes: Node3D[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    // Fibonacci sphere for even distribution
    const phi = Math.acos(1 - (2 * (i + 0.5)) / NODE_COUNT);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 170 + Math.random() * 30;
    const type: Node3D['type'] =
      i < 3 ? 'warehouse' : i % 4 === 0 ? 'drug' : 'phc';
    nodes.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
      type,
      label:
        type === 'warehouse'
          ? ['Central Warehouse', 'District Store A', 'District Store B'][i]
          : type === 'drug'
            ? 'Batch node'
            : 'PHC node',
      risk: type === 'phc' ? Math.random() : 0.5,
      pulse: Math.random() * Math.PI * 2,
    });
  }
  const edges: Edge[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    for (let j = i + 1; j < NODE_COUNT; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dz = nodes[i].z - nodes[j].z;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < LINK_DISTANCE) edges.push({ a: i, b: j, flow: Math.random() });
    }
  }
  return { nodes, edges };
}

export default function Mesh3D({ className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { nodes, edges } = buildGraph();
    let rotX = -0.35;
    let rotY = 0.6;
    let velX = 0;
    let velY = 0.0016;
    let targetRotX = rotX;
    let targetRotY = rotY;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const project = (n: Node3D) => {
      // rotate X then Y
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      let x = n.x * cy + n.z * sy;
      let z = -n.x * sy + n.z * cy;
      let y = n.y * cx - z * sx;
      z = n.y * sx + z * cx;
      const scale = 420 / (420 + z);
      return { sx: x * scale, sy: y * scale, z, scale };
    };

    const nodeColor = (n: Node3D) => {
      if (n.type === 'warehouse') return [45, 212, 191];
      if (n.type === 'drug') return [250, 204, 21];
      const r = n.risk;
      if (r > 0.75) return [248, 113, 113];
      if (r > 0.45) return [251, 191, 36];
      return [94, 234, 212];
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
      if (!dragging) return;
      velY = (e.clientX - lastX) * 0.00035;
      velX = (e.clientY - lastY) * 0.00035;
      targetRotY += (e.clientX - lastX) * 0.005;
      targetRotX += (e.clientY - lastY) * 0.005;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => { dragging = false; };
    const onLeave = () => { mouseX = -9999; mouseY = -9999; };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointerleave', onLeave);

    const frame = (t: number) => {
      if (!dragging) {
        targetRotY += velY;
        targetRotX += velX;
        velY += (0.0016 - velY) * 0.02;
        velX += (0 - velX) * 0.02;
        targetRotX += (-0.35 - targetRotX) * 0.005;
      }
      rotX += (targetRotX - rotX) * 0.08;
      rotY += (targetRotY - rotY) * 0.08;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cyy = h / 2;

      const projected = nodes.map((n) => ({ n, p: project(n) }));

      // edges
      for (const e of edges) {
        const A = projected[e.a], B = projected[e.b];
        const depth = (A.p.scale + B.p.scale) / 2;
        const alpha = Math.min(0.35, 0.12 * depth);
        const mx = (A.p.sx + B.p.sx) / 2, my = (A.p.sy + B.p.sy) / 2;
        // proximity highlight
        const near = Math.hypot(mx + cx - mouseX, my + cyy - mouseY) < 90;
        ctx.beginPath();
        ctx.moveTo(cx + A.p.sx, cyy + A.p.sy);
        ctx.lineTo(cx + B.p.sx, cyy + B.p.sy);
        ctx.strokeStyle = near
          ? `rgba(45, 212, 191, ${alpha + 0.25})`
          : `rgba(45, 212, 191, ${alpha})`;
        ctx.lineWidth = near ? 1.4 : 0.7;
        ctx.stroke();

        // moving packet
        const tt = ((t / 2600 + e.flow) % 1);
        if (near || e.flow > 0.86) {
          const px = cx + A.p.sx + (B.p.sx - A.p.sx) * tt;
          const py = cyy + A.p.sy + (B.p.sy - A.p.sy) * tt;
          ctx.beginPath();
          ctx.arc(px, py, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(153, 246, 228, 0.9)';
          ctx.fill();
        }
      }

      // nodes (far first)
      projected
        .slice()
        .sort((a, b) => b.p.z - a.p.z)
        .forEach(({ n, p }) => {
          const px = cx + p.sx, py = cyy + p.sy;
          const near = Math.hypot(px - mouseX, py - mouseY) < 42;
          const base = n.type === 'warehouse' ? 4.5 : n.type === 'drug' ? 2.6 : 3;
          const pulse = 1 + 0.18 * Math.sin(t / 500 + n.pulse);
          const rr = base * p.scale * pulse * (near ? 1.7 : 1);
          const [r, g, b] = nodeColor(n);

          if (near) {
            ctx.beginPath();
            ctx.arc(px, py, rr + 9, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.12)`;
            ctx.fill();
            // label
            ctx.font = '600 10px Inter, sans-serif';
            ctx.fillStyle = 'rgba(240, 253, 250, 0.95)';
            ctx.textAlign = 'center';
            ctx.fillText(
              n.type === 'warehouse' ? n.label : n.type === 'phc' ? `PHC · risk ${(n.risk * 100) | 0}%` : 'Batch in transit',
              px,
              py - rr - 8,
            );
          }
          if (p.z < 40) {
            // depth glow
            ctx.beginPath();
            ctx.arc(px, py, rr * 2.4, 0, Math.PI * 2);
            const grad = ctx.createRadialGradient(px, py, 0, px, py, rr * 2.4);
            grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.22 * p.scale})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(px, py, rr, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, 0.4 + p.scale * 0.6)})`;
          ctx.fill();
        });

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ touchAction: 'none', cursor: 'grab' }}
    />
  );
}
