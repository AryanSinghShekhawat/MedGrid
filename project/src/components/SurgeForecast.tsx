import { Activity, ShieldAlert, TrendingUp } from 'lucide-react';
import type { RiskLevel, SurgeRow } from '@/data/mockData';
import { surgeForecast } from '@/data/mockData';

const riskLabels = ['Low', 'Moderate', 'High', 'Very High'] as const;

const cellColors: Record<RiskLevel, string> = {
  0: 'bg-teal-100 text-teal-900',
  1: 'bg-amber-100 text-amber-800',
  2: 'bg-amber-400 text-amber-900',
  3: 'bg-coral-600 text-white',
};

const diseaseIcon = { Dengue: Activity, Malaria: ShieldAlert } as const;

function SurgeCard({ row }: { row: SurgeRow }) {
  const Icon = diseaseIcon[row.disease];
  const peak = Math.max(...row.weeks) as RiskLevel;
  const rising = row.weeks[3] > row.weeks[0];

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition-shadow hover:shadow-pop">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${peak >= 3 ? 'bg-coral-50 text-coral-600' : peak === 2 ? 'bg-amber-50 text-amber-600' : 'bg-teal-50 text-teal-800'}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold tracking-tight text-slate-900">{row.district}</p>
            <p className="text-xs text-slate-500">{row.disease} risk · 4-week outlook</p>
          </div>
        </div>
        {peak >= 3 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-coral-50 px-2.5 py-1 text-xs font-medium text-coral-600 ring-1 ring-inset ring-coral-600/20">
            <TrendingUp className="h-3 w-3" /> Act now
          </span>
        ) : rising ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-600 ring-1 ring-inset ring-amber-600/20">
            <TrendingUp className="h-3 w-3" /> Rising
          </span>
        ) : null}
      </div>

      {/* Heatmap strip: one cell per week */}
      <div className="grid grid-cols-4 gap-1.5">
        {row.weeks.map((level, i) => (
          <div key={i}>
            <div
              className={`flex h-12 items-center justify-center rounded-lg text-xs font-semibold transition-transform hover:scale-[1.03] ${cellColors[level]}`}
              title={`${row.disease} · ${row.district} · ${i === 0 ? 'this week' : `week ${i + 1}`}: ${riskLabels[level]}`}
            >
              {riskLabels[level]}
            </div>
            <p className="mt-1 text-center text-[10px] font-medium uppercase tracking-wide text-slate-400">
              {i === 0 ? 'This week' : `W${i + 1}`}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-teal-100 bg-teal-50 p-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-teal-800">Recommended action</p>
        <p className="mt-1 text-sm leading-relaxed text-teal-900">{row.action}</p>
      </div>
    </div>
  );
}

export default function SurgeForecast() {
  const highRisk = surgeForecast
    .filter((r) => Math.max(...r.weeks) >= 3)
    .map((r) => `${r.disease} — ${r.district}`);

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl bg-teal-800 p-5 text-white shadow-card sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-teal-700/50" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-teal-700/30" />
        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-200">
          Weekly epidemiology bulletin · week 51
        </p>
        <h2 className="mt-1 text-lg font-bold">Seasonal surge alert</h2>
        {highRisk.length > 0 ? (
          <p className="relative mt-1 max-w-3xl text-sm leading-relaxed text-teal-100">
            High risk this cycle: {highRisk.join(' · ')}. Prioritise pre-positioning and redistribution for these
            districts before the peak weeks.
          </p>
        ) : (
          <p className="relative mt-1 text-sm text-teal-100">No districts at high risk in the next 4 weeks.</p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {surgeForecast.map((row) => (
          <SurgeCard key={`${row.district}-${row.disease}`} row={row} />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 text-xs text-slate-500 shadow-card">
        <span className="font-semibold uppercase tracking-wide text-slate-600">Risk scale</span>
        {riskLabels.map((label, i) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-sm ${cellColors[i as RiskLevel]}`} />
            {label}
          </span>
        ))}
        <span className="ml-auto italic">Model: seasonal composite (cases, rainfall, vector density) — demo data</span>
      </div>
    </div>
  );
}
