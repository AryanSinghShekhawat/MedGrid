import { AlertOctagon, AlertTriangle, CheckCircle2, PackageX, X } from 'lucide-react';
import type { Phc, Status } from '@/data/mockData';
import { drugMap } from '@/data/mockData';
import { daysToExpiry, formatDate, statusStyles } from '@/lib/status';

export type RowVm = {
  id: string;
  phc: Phc;
  drugId: string;
  drugName: string;
  batchNo: string;
  stock: number;
  minThreshold: number;
  expiry: string;
  status: Status;
};

export function SummaryStrip({ rows }: { rows: RowVm[] }) {
  const total = rows.length;
  const low = rows.filter((r) => r.status === 'Low Stock').length;
  const near = rows.filter((r) => r.status === 'Near Expiry').length;
  const expired = rows.filter((r) => r.status === 'Expired').length;

  const cards = [
    { label: 'Total SKUs', value: total, icon: CheckCircle2, cls: 'text-teal-800 bg-teal-50' },
    { label: 'Low Stock', value: low, icon: AlertTriangle, cls: 'text-amber-600 bg-amber-50' },
    { label: 'Near Expiry (≤60d)', value: near, icon: AlertOctagon, cls: 'text-amber-600 bg-amber-50' },
    { label: 'Expired', value: expired, icon: PackageX, cls: 'text-coral-600 bg-coral-50' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-card transition-shadow hover:shadow-pop">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-105 ${c.cls}`}>
            <c.icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold leading-tight tabular-nums">{c.value}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{c.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const s = statusStyles[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${s.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

function StockBar({ stock, minThreshold }: { stock: number; minThreshold: number }) {
  const pct = Math.min(100, Math.round((stock / (minThreshold * 2)) * 100));
  const bar = stock < minThreshold ? 'bg-amber-500' : 'bg-teal-600';
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="font-medium">{stock.toLocaleString()}</span>
      <span className="text-xs text-slate-400">/ min {minThreshold.toLocaleString()}</span>
    </div>
  );
}

export function ExpiryCell({ expiry, status }: { expiry: string; status: Status }) {
  const dte = daysToExpiry(expiry);
  const label =
    dte < 0 ? `${Math.abs(dte)}d overdue` : dte === 0 ? 'expires today' : `${dte}d left`;
  return (
    <div>
      <p className="font-medium">{formatDate(expiry)}</p>
      <p className={`text-xs ${status === 'Expired' ? 'text-coral-600' : status === 'Near Expiry' ? 'text-amber-600' : 'text-slate-400'}`}>
        {label}
      </p>
    </div>
  );
}

export function PhcDetailPanel({ phc, rows, onClose }: { phc: Phc; rows: RowVm[]; onClose: () => void }) {
  const stock = rows.filter((r) => r.phc.id === phc.id);

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/30" onClick={onClose}>
      <aside
        className="h-full w-full max-w-md animate-slide-in-right overflow-y-auto bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight text-slate-900">{phc.name}</h2>
              <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-teal-800 ring-1 ring-inset ring-teal-100">
                {phc.district}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              Serves {phc.population.toLocaleString()} people · Medical officer: <span className="font-medium text-slate-700">{phc.officer}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close detail panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="divide-y divide-slate-50 px-5">
          {stock.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-slate-50/70">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{r.drugName}</p>
                <div className="text-xs text-slate-500">
                <p>Stock {r.stock.toLocaleString()} · min {r.minThreshold.toLocaleString()} · expiry {formatDate(r.expiry)}</p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">Batch {r.batchNo}</p>
              </div>
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
          {stock.length === 0 && (
            <p className="py-6 text-sm text-slate-500">No stock records match the current filters.</p>
          )}
        </div>
        {stock.length > 0 && (
          <div className="mx-5 my-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            <p className="font-semibold uppercase tracking-wide text-slate-600">Panel summary</p>
            <p className="mt-1 leading-relaxed">
              {stock.length} stock records · {stock.filter((r) => r.status === 'OK').length} within norms ·{' '}
              {stock.filter((r) => r.status !== 'OK').length} need attention. Row click sources from the currently
              filtered grid; clear filters to always see the full list.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}

type Props = {
  rows: RowVm[];
  onRowClick: (phc: Phc) => void;
};

export default function InventoryGrid({ rows, onRowClick }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200/70 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3 font-semibold">PHC</th>
              <th className="px-4 py-3 font-semibold">District</th>
              <th className="px-4 py-3 font-semibold">Medicine</th>
              <th className="px-4 py-3 font-semibold">Stock / Threshold</th>
              <th className="px-4 py-3 font-semibold">Expiry</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map((r) => (
              <tr
                key={r.id}
                onClick={() => onRowClick(r.phc)}
                className="cursor-pointer transition-colors hover:bg-teal-50/50"
              >
                <td className="px-5 py-3.5 font-medium text-teal-800">{r.phc.name}</td>
                <td className="px-4 py-3.5 text-slate-600">{r.phc.district}</td>
                <td className="px-4 py-3.5">
                  <p className="font-medium">{r.drugName}</p>
                  <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                    {drugMap[r.drugId]?.category}
                    <span className="font-mono text-[11px] text-slate-400">· {r.batchNo}</span>
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <StockBar stock={r.stock} minThreshold={r.minThreshold} />
                </td>
                <td className="px-4 py-3.5">
                  <ExpiryCell expiry={r.expiry} status={r.status} />
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={r.status} />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                  No stock records match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-400">
        Showing {rows.length} records · click any row to view that PHC's full stock list
      </p>
    </div>
  );
}
