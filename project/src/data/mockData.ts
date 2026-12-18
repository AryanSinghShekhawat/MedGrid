export type Status = 'OK' | 'Low Stock' | 'Near Expiry' | 'Expired';

export type Phc = {
  id: string;
  name: string;
  district: string;
  population: number;
  officer: string;
};

export type DrugCategory = 'Analgesic' | 'Antimalarial' | 'Antibiotic' | 'Chronic Care' | 'IV/Rehydration';

export type Drug = {
  id: string;
  name: string;
  category: DrugCategory;
};

export type InventoryRow = {
  id: string;
  phcId: string;
  drugId: string;
  batchNo: string;
  stock: number;
  minThreshold: number;
  expiry: string; // ISO date
};

export type TransferBatch = {
  id: string;
  drugId: string;
  batchNo: string;
  quantity: number;
  fromPhcId: string;
  toPhcId: string;
  expiry: string;
  dispatched: boolean;
};

export type RiskLevel = 0 | 1 | 2 | 3; // Low, Moderate, High, Very High

export type SurgeRow = {
  district: string;
  disease: 'Dengue' | 'Malaria';
  weeks: [RiskLevel, RiskLevel, RiskLevel, RiskLevel];
  action: string;
};

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const drugs: Drug[] = [
  { id: 'd1', name: 'Paracetamol 500mg (tabs)', category: 'Analgesic' },
  { id: 'd2', name: 'ORS Sachets', category: 'IV/Rehydration' },
  { id: 'd3', name: 'Chloroquine 250mg (tabs)', category: 'Antimalarial' },
  { id: 'd4', name: 'ACT (Artemisinin Combo)', category: 'Antimalarial' },
  { id: 'd5', name: 'Amoxicillin 500mg (caps)', category: 'Antibiotic' },
  { id: 'd6', name: 'Metformin 500mg (tabs)', category: 'Chronic Care' },
  { id: 'd7', name: 'Insulin Isophane (vials)', category: 'Chronic Care' },
  { id: 'd8', name: 'IV Fluids Ringer Lactate', category: 'IV/Rehydration' },
  { id: 'd9', name: 'Zinc Dispersible 20mg (tabs)', category: 'Analgesic' },
  { id: 'd10', name: 'Oxytocin Injection (amps)', category: 'IV/Rehydration' },
];

export const drugMap: Record<string, Drug> = Object.fromEntries(drugs.map((d) => [d.id, d]));

export const phcs: Phc[] = [
  { id: 'p1', name: 'PHC Tadipatri', district: 'Anantapur', population: 42500, officer: 'Dr. S. Reddy' },
  { id: 'p2', name: 'PHC Guntakal', district: 'Anantapur', population: 38100, officer: 'Dr. M. Hussian' },
  { id: 'p3', name: 'PHC Rapthadu', district: 'Anantapur', population: 22400, officer: 'Dr. K. Devi' },
  { id: 'p4', name: 'PHC Kallur', district: 'Kurnool', population: 30900, officer: 'Dr. R. Shaik' },
  { id: 'p5', name: 'PHC Nandikotkur', district: 'Kurnool', population: 27650, officer: 'Dr. A. Prasad' },
  { id: 'p6', name: 'PHC Palamaner', district: 'Chittoor', population: 35800, officer: 'Dr. J. Mary' },
  { id: 'p7', name: 'PHC Bangarupalem', district: 'Chittoor', population: 19400, officer: 'Dr. V. Narayan' },
];

export const phcMap: Record<string, Phc> = Object.fromEntries(phcs.map((p) => [p.id, p]));

export const districts = [...new Set(phcs.map((p) => p.district))].sort();

// Expiry offsets are relative to "today" so the demo always shows a realistic mix:
// a few already expired, several within 30-60 days, rest safely far out.
const drugCodes: Record<string, string> = {
  d1: 'PARA', d2: 'ORS', d3: 'CHL', d4: 'ACT', d5: 'AMX',
  d6: 'MET', d7: 'INS', d8: 'RL', d9: 'ZNC', d10: 'OXY',
};

const inventoryRaw: Omit<InventoryRow, 'batchNo'>[] = [
  { id: 'i01', phcId: 'p1', drugId: 'd1', stock: 4200, minThreshold: 1500, expiry: daysFromNow(410) },
  { id: 'i02', phcId: 'p1', drugId: 'd2', stock: 620, minThreshold: 400, expiry: daysFromNow(520) },
  { id: 'i03', phcId: 'p1', drugId: 'd4', stock: 95, minThreshold: 150, expiry: daysFromNow(38) },
  { id: 'i04', phcId: 'p1', drugId: 'd5', stock: 210, minThreshold: 250, expiry: daysFromNow(240) },
  { id: 'i05', phcId: 'p1', drugId: 'd7', stock: 40, minThreshold: 30, expiry: daysFromNow(-12) },
  { id: 'i06', phcId: 'p1', drugId: 'd8', stock: 180, minThreshold: 120, expiry: daysFromNow(300) },
  { id: 'i07', phcId: 'p2', drugId: 'd1', stock: 5100, minThreshold: 1500, expiry: daysFromNow(385) },
  { id: 'i08', phcId: 'p2', drugId: 'd2', stock: 280, minThreshold: 400, expiry: daysFromNow(455) },
  { id: 'i09', phcId: 'p2', drugId: 'd3', stock: 640, minThreshold: 200, expiry: daysFromNow(48) },
  { id: 'i10', phcId: 'p2', drugId: 'd5', stock: 480, minThreshold: 250, expiry: daysFromNow(190) },
  { id: 'i11', phcId: 'p2', drugId: 'd6', stock: 860, minThreshold: 300, expiry: daysFromNow(26) },
  { id: 'i12', phcId: 'p3', drugId: 'd1', stock: 900, minThreshold: 800, expiry: daysFromNow(375) },
  { id: 'i13', phcId: 'p3', drugId: 'd3', stock: 1200, minThreshold: 200, expiry: daysFromNow(41) },
  { id: 'i14', phcId: 'p3', drugId: 'd4', stock: 240, minThreshold: 100, expiry: daysFromNow(560) },
  { id: 'i15', phcId: 'p3', drugId: 'd8', stock: 60, minThreshold: 120, expiry: daysFromNow(150) },
  { id: 'i16', phcId: 'p3', drugId: 'd9', stock: 1500, minThreshold: 500, expiry: daysFromNow(33) },
  { id: 'i17', phcId: 'p4', drugId: 'd1', stock: 3800, minThreshold: 1200, expiry: daysFromNow(430) },
  { id: 'i18', phcId: 'p4', drugId: 'd2', stock: 710, minThreshold: 350, expiry: daysFromNow(365) },
  { id: 'i19', phcId: 'p4', drugId: 'd4', stock: 180, minThreshold: 120, expiry: daysFromNow(210) },
  { id: 'i20', phcId: 'p4', drugId: 'd6', stock: 320, minThreshold: 300, expiry: daysFromNow(595) },
  { id: 'i21', phcId: 'p4', drugId: 'd10', stock: 85, minThreshold: 60, expiry: daysFromNow(-25) },
  { id: 'i22', phcId: 'p5', drugId: 'd1', stock: 1100, minThreshold: 1200, expiry: daysFromNow(298) },
  { id: 'i23', phcId: 'p5', drugId: 'd2', stock: 150, minThreshold: 350, expiry: daysFromNow(275) },
  { id: 'i24', phcId: 'p5', drugId: 'd5', stock: 95, minThreshold: 200, expiry: daysFromNow(310) },
  { id: 'i25', phcId: 'p5', drugId: 'd7', stock: 55, minThreshold: 30, expiry: daysFromNow(150) },
  { id: 'i26', phcId: 'p5', drugId: 'd8', stock: 240, minThreshold: 120, expiry: daysFromNow(21) },
  { id: 'i27', phcId: 'p6', drugId: 'd1', stock: 4600, minThreshold: 1400, expiry: daysFromNow(440) },
  { id: 'i28', phcId: 'p6', drugId: 'd3', stock: 380, minThreshold: 200, expiry: daysFromNow(115) },
  { id: 'i29', phcId: 'p6', drugId: 'd4', stock: 210, minThreshold: 130, expiry: daysFromNow(52) },
  { id: 'i30', phcId: 'p6', drugId: 'd6', stock: 740, minThreshold: 280, expiry: daysFromNow(505) },
  { id: 'i31', phcId: 'p6', drugId: 'd9', stock: 2200, minThreshold: 500, expiry: daysFromNow(36) },
  { id: 'i32', phcId: 'p7', drugId: 'd1', stock: 1600, minThreshold: 900, expiry: daysFromNow(320) },
  { id: 'i33', phcId: 'p7', drugId: 'd2', stock: 430, minThreshold: 300, expiry: daysFromNow(280) },
  { id: 'i34', phcId: 'p7', drugId: 'd5', stock: 340, minThreshold: 180, expiry: daysFromNow(200) },
  { id: 'i35', phcId: 'p7', drugId: 'd10', stock: 40, minThreshold: 60, expiry: daysFromNow(44) },
];

export const inventory: InventoryRow[] = inventoryRaw.map((r, i) => ({
  ...r,
  batchNo: `${drugCodes[r.drugId]}-${2601 + i * 7}${String.fromCharCode(65 + (i % 3))}`,
}));

const batchesRaw: Omit<TransferBatch, 'batchNo'>[] = [
  { id: 'b1', drugId: 'd9', quantity: 1200, fromPhcId: 'p3', toPhcId: 'p5', expiry: daysFromNow(33), dispatched: false },
  { id: 'b2', drugId: 'd3', quantity: 950, fromPhcId: 'p3', toPhcId: 'p6', expiry: daysFromNow(41), dispatched: false },
  { id: 'b3', drugId: 'd8', quantity: 160, fromPhcId: 'p5', toPhcId: 'p3', expiry: daysFromNow(21), dispatched: false },
  { id: 'b4', drugId: 'd1', quantity: 2800, fromPhcId: 'p2', toPhcId: 'p4', expiry: daysFromNow(48), dispatched: false },
  { id: 'b5', drugId: 'd6', quantity: 700, fromPhcId: 'p2', toPhcId: 'p4', expiry: daysFromNow(26), dispatched: false },
  { id: 'b6', drugId: 'd4', quantity: 110, fromPhcId: 'p1', toPhcId: 'p6', expiry: daysFromNow(38), dispatched: false },
  { id: 'b7', drugId: 'd10', quantity: 35, fromPhcId: 'p7', toPhcId: 'p4', expiry: daysFromNow(44), dispatched: false },
];

export const initialBatches: TransferBatch[] = batchesRaw.map((b, i) => ({
  ...b,
  batchNo: `${drugCodes[b.drugId]}-R${410 + i * 3}`,
}));

export const surgeForecast: SurgeRow[] = [
  {
    district: 'Anantapur',
    disease: 'Dengue',
    weeks: [2, 3, 3, 2],
    action: 'Pre-position ORS, paracetamol and platelet-monitoring supplies; avoid aspirin/NSAID stockouts.',
  },
  {
    district: 'Anantapur',
    disease: 'Malaria',
    weeks: [1, 1, 2, 2],
    action: 'Confirm blood smear kit supply at all PHCs; routine ACT stock is adequate.',
  },
  {
    district: 'Kurnool',
    disease: 'Dengue',
    weeks: [1, 2, 2, 3],
    action: 'Rising trend in weeks 3-4 — move near-expiry IV fluids to PHC Kallur and PHC Nandikotkur.',
  },
  {
    district: 'Kurnool',
    disease: 'Malaria',
    weeks: [0, 1, 1, 1],
    action: 'Low risk. Maintain current chloroquine levels; no action needed this cycle.',
  },
  {
    district: 'Chittoor',
    disease: 'Dengue',
    weeks: [3, 3, 2, 2],
    action: 'Peak risk now — redistribute near-expiry paracetamol from PHC Bangarupalem to PHC Palamaner.',
  },
  {
    district: 'Chittoor',
    disease: 'Malaria',
    weeks: [2, 2, 3, 3],
    action: 'Escalating risk — pre-position ACT at PHC Palamaner and issue bed-net advisory to ASHA teams.',
  },
];
