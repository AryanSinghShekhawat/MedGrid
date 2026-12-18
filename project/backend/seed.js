const db = require('./db');

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const drugs = [
  ['d1', 'Paracetamol 500mg (tabs)', 'Analgesic'],
  ['d2', 'ORS Sachets', 'IV/Rehydration'],
  ['d3', 'Chloroquine 250mg (tabs)', 'Antimalarial'],
  ['d4', 'ACT (Artemisinin Combo)', 'Antimalarial'],
  ['d5', 'Amoxicillin 500mg (caps)', 'Antibiotic'],
  ['d6', 'Metformin 500mg (tabs)', 'Chronic Care'],
  ['d7', 'Insulin Isophane (vials)', 'Chronic Care'],
  ['d8', 'IV Fluids Ringer Lactate', 'IV/Rehydration'],
  ['d9', 'Zinc Dispersible 20mg (tabs)', 'Analgesic'],
  ['d10', 'Oxytocin Injection (amps)', 'IV/Rehydration'],
];

const phcs = [
  ['p1', 'PHC Tadipatri', 'Anantapur', 42500, 'Dr. S. Reddy'],
  ['p2', 'PHC Guntakal', 'Anantapur', 38100, 'Dr. M. Hussian'],
  ['p3', 'PHC Rapthadu', 'Anantapur', 22400, 'Dr. K. Devi'],
  ['p4', 'PHC Kallur', 'Kurnool', 30900, 'Dr. R. Shaik'],
  ['p5', 'PHC Nandikotkur', 'Kurnool', 27650, 'Dr. A. Prasad'],
  ['p6', 'PHC Palamaner', 'Chittoor', 35800, 'Dr. J. Mary'],
  ['p7', 'PHC Bangarupalem', 'Chittoor', 19400, 'Dr. V. Narayan'],
];

const inventoryRaw = [
  ['i01','p1','d1',4200,1500,410], ['i02','p1','d2',620,400,520], ['i03','p1','d4',95,150,38],
  ['i04','p1','d5',210,250,240], ['i05','p1','d7',40,30,-12], ['i06','p1','d8',180,120,300],
  ['i07','p2','d1',5100,1500,385], ['i08','p2','d2',280,400,455], ['i09','p2','d3',640,200,48],
  ['i10','p2','d5',480,250,190], ['i11','p2','d6',860,300,26], ['i12','p3','d1',900,800,375],
  ['i13','p3','d3',1200,200,41], ['i14','p3','d4',240,100,560], ['i15','p3','d8',60,120,150],
  ['i16','p3','d9',1500,500,33], ['i17','p4','d1',3800,1200,430], ['i18','p4','d2',710,350,365],
  ['i19','p4','d4',180,120,210], ['i20','p4','d6',320,300,595], ['i21','p4','d10',85,60,-25],
  ['i22','p5','d1',1100,1200,298], ['i23','p5','d2',150,350,275], ['i24','p5','d5',95,200,310],
  ['i25','p5','d7',55,30,150], ['i26','p5','d8',240,120,21], ['i27','p6','d1',4600,1400,440],
  ['i28','p6','d3',380,200,115], ['i29','p6','d4',210,130,52], ['i30','p6','d6',740,280,505],
  ['i31','p6','d9',2200,500,36], ['i32','p7','d1',1600,900,320], ['i33','p7','d2',430,300,280],
  ['i34','p7','d5',340,180,200], ['i35','p7','d10',40,60,44],
];

const drugCodes = { d1:'PARA',d2:'ORS',d3:'CHL',d4:'ACT',d5:'AMX',d6:'MET',d7:'INS',d8:'RL',d9:'ZNC',d10:'OXY' };

const batchesRaw = [
  ['b1','d9',1200,'p3','p5',33,0], ['b2','d3',950,'p3','p6',41,0],
  ['b3','d8',160,'p5','p3',21,0], ['b4','d1',2800,'p2','p4',48,0],
  ['b5','d6',700,'p2','p4',26,0], ['b6','d4',110,'p1','p6',38,0],
  ['b7','d10',35,'p7','p4',44,0],
];

db.exec('BEGIN');

try {
  db.exec('DELETE FROM redistribution_alert; DELETE FROM stock_batch; DELETE FROM transfer_batch; DELETE FROM disease_surveillance; DELETE FROM phc; DELETE FROM drug;');

  const insDrug = db.prepare('INSERT INTO drug (id, name, category) VALUES (?, ?, ?)');
  for (const d of drugs) insDrug.run(...d);

  const insPhc = db.prepare('INSERT INTO phc (id, name, district, population, officer) VALUES (?, ?, ?, ?, ?)');
  for (const p of phcs) insPhc.run(...p);

  const insStock = db.prepare('INSERT INTO stock_batch (id, phc_id, drug_id, batch_no, stock, min_threshold, expiry) VALUES (?, ?, ?, ?, ?, ?, ?)');
  inventoryRaw.forEach((r, i) => {
    const [id, phcId, drugId, stock, min, offset] = r;
    const batchNo = `${drugCodes[drugId]}-${2601 + i * 7}${String.fromCharCode(65 + (i % 3))}`;
    insStock.run(id, phcId, drugId, batchNo, stock, min, daysFromNow(offset));
  });

  const insBatch = db.prepare('INSERT INTO transfer_batch (id, drug_id, batch_no, quantity, from_phc_id, to_phc_id, expiry, dispatched) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  batchesRaw.forEach((b, i) => {
    const [id, drugId, qty, from, to, offset, dispatched] = b;
    const batchNo = `${drugCodes[drugId]}-R${410 + i * 3}`;
    insBatch.run(id, drugId, batchNo, qty, from, to, daysFromNow(offset), dispatched);
  });

  const insSurv = db.prepare('INSERT INTO disease_surveillance (phc_id, disease, report_date, cases) VALUES (?, ?, ?, ?)');
  const phcIds = ['p1','p2','p3','p4','p5','p6','p7'];
  const diseases = ['Dengue', 'Malaria'];
  for (const pid of phcIds) {
    for (const dis of diseases) {
      for (let w = 11; w >= 0; w--) {
        const base = pid === 'p1' && dis === 'Dengue' ? 18 : pid === 'p6' && dis === 'Malaria' ? 15 : 8;
        const trend = pid === 'p1' && dis === 'Dengue' ? (11 - w) * 3 : 0;
        const cases = base + trend + Math.floor(Math.random() * 6);
        insSurv.run(pid, dis, daysFromNow(-w * 7), cases);
      }
    }
  }

  db.exec('COMMIT');
  console.log('Seeded medgrid.db (including 12 weeks of surveillance data)');
} catch (err) {
  db.exec('ROLLBACK');
  console.error('Seed failed:', err);
  process.exit(1);
}
