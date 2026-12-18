const express = require('express');
const cors = require('cors');
const db = require('./db');
const { forecastDemand } = require('./services/forecast');
const { startCron } = require('./jobs/expiryScan');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/phc', (_req, res) => res.json(db.prepare('SELECT * FROM phc').all()));
app.get('/api/drugs', (_req, res) => res.json(db.prepare('SELECT * FROM drug').all()));
app.get('/api/inventory', (_req, res) => res.json(db.prepare('SELECT * FROM stock_batch').all()));
app.get('/api/batches', (_req, res) => res.json(db.prepare('SELECT * FROM transfer_batch').all()));
app.get('/api/alerts', (_req, res) => res.json(db.prepare('SELECT * FROM redistribution_alert ORDER BY created_at DESC').all()));

app.post('/api/batches/:id/dispatch', (req, res) => {
  const info = db.prepare('UPDATE transfer_batch SET dispatched = 1 WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Batch not found' });
  res.json({ ok: true, id: req.params.id });
});

app.get('/api/forecast/:phcId', (req, res) => {
  const rows = db.prepare('SELECT disease, cases, report_date FROM disease_surveillance WHERE phc_id = ? ORDER BY report_date ASC').all(req.params.phcId);
  if (rows.length === 0) return res.json({ phcId: req.params.phcId, forecast: [] });

  const byDisease = {};
  for (const r of rows) (byDisease[r.disease] ||= []).push(r.cases);
  const forecast = Object.entries(byDisease).map(([disease, cases]) => ({
    disease,
    next4Weeks: forecastDemand(cases.slice(0, -2), cases.slice(-2)),
  }));
  res.json({ phcId: req.params.phcId, forecast });
});

app.listen(4000, () => {
  console.log('MedGrid backend on http://localhost:4000');
  startCron();
});
