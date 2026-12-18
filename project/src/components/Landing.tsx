import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Boxes,
  CloudSun,
  LineChart,
  Radar,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import Mesh3D from '@/components/Mesh3D';

type Props = {
  onEnter: () => void;
};

const tickerItems = [
  'Dengue risk VERY HIGH — Chittoor district, weeks 1–2',
  'Batch ZNC-2629C expires in 33 days — redistribution queued',
  'PHC Rapthadu chloroquine surplus 950 units — transfer to Palamaner',
  'Expired insulin vials withdrawn at PHC Tadipatri — disposal logged',
  'IV fluids stock low at PHC Nandikotkur — 60% below threshold',
  'Physical stock audit synced — 7 of 7 PHCs reported',
];

const features = [
  {
    icon: Boxes,
    title: 'Live inventory grid',
    body: 'Every batch across 7 PHCs and 3 districts, statused in real time: OK, Low Stock, Near Expiry, Expired. One glance, zero surprises.',
  },
  {
    icon: Radar,
    title: 'Predictive surge forecast',
    body: 'A 4-week dengue and malaria heatmap by district, so you pre-position ORS and ACT before the cases arrive — not after.',
  },
  {
    icon: Truck,
    title: 'Expiry-prevention queue',
    body: 'Near-expiry batches are scored by quantity ÷ days-to-expiry and routed from surplus PHCs to demand hotspots. Wastage becomes coverage.',
  },
  {
    icon: LineChart,
    title: 'Decision-grade clarity',
    body: 'Threshold bars, priority scores, and audit-ready batch ledgers designed with district health officers, not for a slide deck.',
  },
];

const steps = [
  { n: '01', title: 'Sync', body: 'PHC returns and warehouse ledgers merge into one live grid each morning.' },
  { n: '02', title: 'Detect', body: 'The engine flags low stock, near-expiry batches, and rising disease risk automatically.' },
  { n: '03', title: 'Decide', body: 'A ranked redistribution queue tells you what to move, from where, to where — and why.' },
  { n: '04', title: 'Dispatch', body: 'One click confirms the transfer, updates every count, and logs the batch trail.' },
];

export default function Landing({ onEnter }: Props) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick((v) => (v + 1) % tickerItems.length), 3200);
    return () => clearInterval(t);
  }, []);

  const scrollEnter = () => {
    document.documentElement.scrollIntoView({ behavior: 'smooth' });
    onEnter();
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#06181B] text-slate-100">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-amber-500/5 blur-3xl" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/15 ring-1 ring-teal-400/30">
            <ShieldCheck className="h-4.5 w-4.5 text-teal-300" />
          </div>
          <span className="text-sm font-bold tracking-tight">
            MedGrid <span className="font-normal text-slate-400">/ District Health</span>
          </span>
        </div>
        <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
          <a href="#platform" className="transition hover:text-teal-300">Platform</a>
          <a href="#workflow" className="transition hover:text-teal-300">How it works</a>
        </div>
        <button
          onClick={onEnter}
          className="group inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-teal-950 transition hover:bg-teal-400 active:scale-95"
        >
          Open console
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </nav>

      {/* Hero */}
      <header className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-2 lg:pt-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/5 px-3 py-1 text-xs font-medium text-teal-300">
            <Activity className="h-3.5 w-3.5" />
            Predictive Essential Medicine Intelligence
          </p>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            No vial expires
            <br />
            <span className="bg-gradient-to-r from-teal-300 via-teal-400 to-amber-300 bg-clip-text text-transparent">
              while a patient waits.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            MedGrid watches every essential medicine batch across your district's Primary Health
            Centres — predicting stockouts, mapping dengue and malaria surges four weeks out, and
            routing near-expiry drugs to where demand lives.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={onEnter}
              className="group inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3.5 text-sm font-bold text-teal-950 shadow-lg shadow-teal-500/20 transition hover:bg-teal-400 active:scale-95"
            >
              Launch live console
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <a
              href="#platform"
              className="rounded-xl border border-white/10 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-teal-400/40 hover:text-teal-300"
            >
              See the platform
            </a>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-6">
            {[
              ['35%', 'less drug wastage'],
              ['4 wks', 'surge lead time'],
              ['7 PHCs', 'live in prototype'],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="text-2xl font-bold text-teal-300">{v}</dt>
                <dd className="mt-0.5 text-xs text-slate-400">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 3D mesh */}
        <div className="relative">
          <div className="absolute inset-0 -z-10 rounded-[2rem] bg-gradient-to-b from-teal-500/5 to-transparent" />
          <Mesh3D className="aspect-square w-full" />
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-slate-300 backdrop-blur">
            Drag to rotate · hover nodes to inspect the supply network
          </div>
          <div className="pointer-events-none absolute right-2 top-2 rounded-lg border border-teal-400/20 bg-teal-400/5 px-2.5 py-1.5 text-[10px] font-medium text-teal-300">
            <span className="mr-2 inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-300" /> warehouse
            </span>
            <span className="mr-2 inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> batch
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-coral-400" /> high-risk PHC
            </span>
          </div>
        </div>
      </header>

      {/* Ticker */}
      <div className="relative z-10 border-y border-white/5 bg-white/[0.02] py-3">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-coral-500/15 px-2.5 py-1 text-[11px] font-semibold text-coral-300">
            <CloudSun className="h-3 w-3" /> LIVE FEED
          </span>
          <p key={tick} className="animate-fade-up truncate text-sm text-slate-300">
            {tickerItems[tick]}
          </p>
        </div>
      </div>

      {/* Features */}
      <section id="platform" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-400">The platform</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
          An operations console built for the moment a decision happens.
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-white/5 bg-white/[0.03] p-6 transition-all hover:-translate-y-1 hover:border-teal-400/30 hover:bg-white/[0.05]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-300 ring-1 ring-teal-400/20 transition group-hover:bg-teal-500/20">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="relative z-10 border-t border-white/5 bg-gradient-to-b from-white/[0.02] to-transparent">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-400">How it works</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Sync → Detect → Decide → Dispatch</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="relative rounded-2xl border border-white/5 bg-white/[0.03] p-6">
                <span className="font-mono text-xs font-semibold text-teal-400/80">{s.n}</span>
                <h3 className="mt-2 font-bold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-teal-400/20 bg-gradient-to-br from-teal-500/15 via-teal-500/5 to-amber-500/10 p-10 text-center sm:p-14">
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-teal-400/10 blur-3xl" />
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Step into the district health operations room.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            The full console is one click away — live inventory grid, surge heatmap, and the
            redistribution queue, loaded with realistic district data.
          </p>
          <button
            onClick={onEnter}
            className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-8 py-4 text-sm font-bold text-teal-950 shadow-lg shadow-teal-500/25 transition hover:bg-teal-400 active:scale-95"
          >
            Enter the console
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:px-6">
          <span>MediGrid — Predictive Essential Medicine Inventory & Expiry-Prevention Grid</span>
          <span>Prototype for demonstration · not a substitute for official drug registers</span>
        </div>
      </footer>
    </div>
  );
}
