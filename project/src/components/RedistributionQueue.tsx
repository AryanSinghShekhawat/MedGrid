import { ArrowRight, CheckCircle2, PackageCheck } from 'lucide-react';
import type { TransferBatch } from '@/data/mockData';
import { drugMap, phcMap } from '@/data/mockData';
import { daysToExpiry, formatDate } from '@/lib/status';

type Props = {
  batches: TransferBatch[];
  onDispatch: (id: string) => void;
};

function priority(qty: number, expiry: string): number {
  const dte = Math.max(1, daysToExpiry(expiry));
  return qty / dte;
}

function priorityStyle(score: number): { label: string; cls: string } {
  if (score >= 25) return { label: 'Critical', cls: 'bg-coral-50 text-coral-600 ring-coral-600/20' };
  if (score >= 10) return { label: 'High', cls: 'bg-amber-50 text-amber-600 ring-amber-600/20' };
  return { label: 'Standard', cls: 'bg-teal-50 text-teal-800 ring-teal-100' };
}

function QueueRow({ batch, onDispatch, index }: { batch: TransferBatch; onDispatch: (id: string) => void; index: number }) {
  const drug = drugMap[batch.drugId];
  const score = priority(batch.quantity, batch.expiry);
  const p = priorityStyle(score);
  const dte = daysToExpiry(batch.expiry);

  return (
    <tr className="transition-colors hover:bg-teal-50/40">
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${p.cls}`}>
            #{index + 1}
          </span>
          <div>
            <p className="font-medium">{drug?.name}</p>
            <p className="mt-0.5 text-xs text-slate-400">
              {drug?.category} · <span className="font-mono text-[11px]">Batch {batch.batchNo}</span>
            </p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 font-medium">{batch.quantity.toLocaleString()}</td>
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-600">{phcMap[batch.fromPhcId]?.name}</span>
          <ArrowRight className="h-4 w-4 shrink-0 text-teal-600" />
          <span className="font-medium text-teal-800">{phcMap[batch.toPhcId]?.name}</span>
        </div>
      </td>
      <td className="px-4 py-3.5">
        <p className="font-medium">{formatDate(batch.expiry)}</p>
        <p className={`text-xs ${dte <= 30 ? 'text-coral-600' : 'text-amber-600'}`}>
          {dte} days to expiry
        </p>
      </td>
      <td className="px-4 py-3.5">
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${p.cls}`}>
          {score.toFixed(1)} · {p.label}
        </span>
      </td>
      <td className="px-4 py-3.5 text-right">
        <button
          onClick={() => onDispatch(batch.id)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-700 active:scale-95"
        >
          <CheckCircle2 className="h-4 w-4" />
          Mark as Dispatched
        </button>
      </td>
    </tr>
  );
}

export default function RedistributionQueue({ batches, onDispatch }: Props) {
  const pending = batches
    .filter((b) => !b.dispatched)
    .sort((a, b) => priority(b.quantity, b.expiry) - priority(a.quantity, a.expiry));
  const dispatched = batches.filter((b) => b.dispatched);

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-4">
          <div>
            <h2 className="font-bold tracking-tight text-slate-900">Pending redistribution</h2>
            <p className="text-xs text-slate-500">
              Priority score = quantity ÷ days-to-expiry. Move these batches before they expire.
            </p>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-100">
            {pending.length} pending
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/70 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3 font-semibold">Medicine</th>
                <th className="px-4 py-3 font-semibold">Quantity</th>
                <th className="px-4 py-3 font-semibold">Move From → To</th>
                <th className="px-4 py-3 font-semibold">Expiry</th>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {pending.map((b, i) => (
                <QueueRow key={b.id} batch={b} index={i} onDispatch={onDispatch} />
              ))}
              {pending.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    All caught up — no batches waiting for redistribution.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-4">
          <PackageCheck className="h-5 w-5 text-teal-600" />
          <h2 className="font-bold tracking-tight text-slate-900">Dispatched</h2>
          <span className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
            {dispatched.length} completed
          </span>
        </div>
        {dispatched.length > 0 ? (
          <ul className="divide-y divide-slate-50">
            {dispatched.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm transition-colors hover:bg-slate-50/70">
                <span className="font-medium">{drugMap[b.drugId]?.name}</span>
                <span className="font-mono text-[11px] text-slate-400">{b.batchNo}</span>
                <span className="text-slate-500">{b.quantity.toLocaleString()} units</span>
                <span className="flex items-center gap-2 text-slate-500">
                  {phcMap[b.fromPhcId]?.name}
                  <ArrowRight className="h-3.5 w-3.5" />
                  {phcMap[b.toPhcId]?.name}
                </span>
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800 ring-1 ring-inset ring-teal-100">
                  <CheckCircle2 className="h-3 w-3" /> Dispatched
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-6 text-sm text-slate-500">
            Nothing dispatched yet. Items you mark as dispatched move here.
          </p>
        )}
      </div>
    </div>
  );
}
