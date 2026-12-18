import { useEffect, useMemo, useState } from 'react';
import { Boxes, Building2, CalendarClock, Radar, Search, Truck } from 'lucide-react';
import Landing from '@/components/Landing';
import InventoryGrid, { PhcDetailPanel, SummaryStrip, type RowVm } from '@/components/InventoryGrid';
import SurgeForecast from '@/components/SurgeForecast';
import RedistributionQueue from '@/components/RedistributionQueue';
import type { Phc, TransferBatch } from '@/data/mockData';
import { drugMap, districts, drugs, initialBatches, inventory, phcMap } from '@/data/mockData';
import { rowStatus } from '@/lib/status';

type TabId = 'inventory' | 'forecast' | 'queue';

const tabs: { id: TabId; label: string; icon: typeof Boxes; count?: number }[] = [
  { id: 'inventory', label: 'Inventory Grid', icon: Boxes },
  { id: 'forecast', label: 'Surge Forecast', icon: Radar },
  { id: 'queue', label: 'Redistribution Queue', icon: Truck },
];

function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export default function App() {
  const [view, setView] = useState<'landing' | 'console'>('landing');
  const [activeTab, setActiveTab] = useState<TabId>('inventory');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [drugFilter, setDrugFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedPhc, setSelectedPhc] = useState<Phc | null>(null);
  const [batches, setBatches] = useState<TransferBatch[]>(initialBatches);
  const [toast, setToast] = useState<string | null>(null);
  const now = useClock();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  //  Keep ALL hooks above any conditional return
  const rows: RowVm[] = useMemo(
    () =>
      inventory.map((r) => ({
        id: r.id,
        phc: phcMap[r.phcId],
        drugId: r.drugId,
        drugName: drugMap[r.drugId]?.name ?? 'Unknown',
        batchNo: r.batchNo,
        stock: r.stock,
        minThreshold: r.minThreshold,
        expiry: r.expiry,
        status: rowStatus(r.stock, r.minThreshold, r.expiry),
      })),
    [],
  );

  //  Conditional return comes AFTER every hook
  if (view === 'landing') {
    return <Landing onEnter={() => setView('console')} />;
  }

  const filteredRows = rows.filter(
    (r) =>
      (districtFilter === 'all' || r.phc.district === districtFilter) &&
      (drugFilter === 'all' || drugMap[r.drugId]?.category === drugFilter) &&
      (statusFilter === 'all' || r.status === statusFilter) &&
      (query.trim() === '' ||
        r.drugName.toLowerCase().includes(query.trim().toLowerCase()) ||
        r.phc.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        r.batchNo.toLowerCase().includes(query.trim().toLowerCase())),
  );

  // Summary counts reflect active filters so the strip doubles as a live tally.
  const summaryRows = filteredRows;

  const dispatchBatch = (id: string) => {
    const b = batches.find((x) => x.id === id);
    setBatches((prev) => prev.map((x) => (x.id === id ? { ...x, dispatched: true } : x)));
    if (b) {
      setToast(
        `${b.quantity.toLocaleString()} units of ${drugMap[b.drugId]?.name} dispatched from ${phcMap[b.fromPhcId]?.name} to ${phcMap[b.toPhcId]?.name}`,
      );
    }
  };

  const hasFilters = districtFilter !== 'all' || drugFilter !== 'all' || statusFilter !== 'all' || query !== '';

  const tabCounts: Partial<Record<TabId, number>> = {
    inventory: filteredRows.length,
    queue: batches.filter((b) => !b.dispatched).length,
  };

  const selectCls =
    'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 hover:border-slate-300';

  return (
    <div className="min-h-screen">
      {/* Utility bar */}
      <div className="bg-teal-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] font-medium sm:px-6">
          <span className="uppercase tracking-widest text-teal-100/90">
            Government Health Services · District Health Administration
          </span>
          <span className="inline-flex items-center gap-1.5 text-teal-100">
            <CalendarClock className="h-3 w-3" />
            {now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
            {' · '}
            {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-800 text-white shadow-card">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  Essential Medicine Inventory &amp; Expiry-Prevention Grid
                </h1>
                <p className="text-xs text-slate-500">
                  District Health Office · Anantapur–Kurnool–Chittoor division · Signed in as{' '}
                  <span className="font-medium text-slate-700">DHO R. Krishnan</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setView('landing')}
                className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-teal-600 hover:text-teal-800 sm:block"
              >
                ← Overview
              </button>
              <span className="hidden items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800 ring-1 ring-inset ring-teal-100 sm:inline-flex">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600" />
                </span>
                Live · synced {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          <nav className="mt-4 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`relative flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === t.id
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-500 hover:bg-white/60 hover:text-slate-700'
                  }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
                {tabCounts[t.id] !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${activeTab === t.id ? 'bg-teal-50 text-teal-800' : 'bg-slate-200 text-slate-600'
                      }`}
                  >
                    {tabCounts[t.id]}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6" key={activeTab}>
        {activeTab === 'inventory' && (
          <div className="animate-fade-up space-y-4">
            <SummaryStrip rows={summaryRows} />
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search medicine, PHC or batch no…"
                  className={`${selectCls} w-64 pl-9 placeholder:font-normal placeholder:text-slate-400`}
                />
              </div>
              <select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)} className={selectCls}>
                <option value="all">All districts</option>
                {districts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <select value={drugFilter} onChange={(e) => setDrugFilter(e.target.value)} className={selectCls}>
                <option value="all">All drug types</option>
                {[...new Set(drugs.map((d) => d.category))].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectCls}>
                <option value="all">All statuses</option>
                {['OK', 'Low Stock', 'Near Expiry', 'Expired'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {hasFilters && (
                <button
                  onClick={() => {
                    setDistrictFilter('all');
                    setDrugFilter('all');
                    setStatusFilter('all');
                    setQuery('');
                  }}
                  className="text-sm font-medium text-teal-800 underline-offset-4 hover:underline"
                >
                  Clear all
                </button>
              )}
              <span className="ml-auto text-xs text-slate-400">
                Last physical stock audit: {now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
            <InventoryGrid rows={filteredRows} onRowClick={setSelectedPhc} />
          </div>
        )}

        {activeTab === 'forecast' && (
          <div className="animate-fade-up">
            <SurgeForecast />
          </div>
        )}

        {activeTab === 'queue' && (
          <div className="animate-fade-up">
            <RedistributionQueue batches={batches} onDispatch={dispatchBatch} />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200/80 py-5">
        <p className="mx-auto max-w-7xl px-4 text-xs text-slate-400 sm:px-6">
          Prototype for demonstration · not a substitute for official drug registers. Data reflects last warehouse
          sync and manual PHC returns.
        </p>
      </footer>

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 animate-toast-in sm:left-auto sm:right-5 sm:translate-x-0">
          <div className="flex items-start gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-pop">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
            <p className="leading-snug">{toast}</p>
          </div>
        </div>
      )}

      {selectedPhc && (
        <PhcDetailPanel phc={selectedPhc} rows={rows} onClose={() => setSelectedPhc(null)} />
      )}
    </div>
  );
}
