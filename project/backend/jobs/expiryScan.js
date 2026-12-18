const cron = require('node-cron');
const db = require('../db');

function scanExpiringBatches() {
  const today = new Date();
  const cutoff = new Date();
  cutoff.setDate(today.getDate() + 180);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const rows = db.prepare(`
    SELECT sb.*, d.category FROM stock_batch sb
    JOIN drug d ON d.id = sb.drug_id
    WHERE sb.expiry <= ? AND sb.stock > 0
  `).all(cutoffStr);

  const insert = db.prepare(`
    INSERT INTO redistribution_alert (from_phc, drug_id, batch_id, quantity, reason)
    SELECT ?, ?, ?, ?, ?
    WHERE NOT EXISTS (
      SELECT 1 FROM redistribution_alert WHERE batch_id = ? AND status = 'pending'
    )
  `);

  let created = 0;
  for (const r of rows) {
    const info = insert.run(r.phc_id, r.drug_id, r.id, r.stock, `Expiring ${r.expiry} · ${r.category}`, r.id);
    created += info.changes;
  }
  console.log(`[expiryScan] ${created} new alert(s) · ${rows.length} batches within 6 months`);
  return created;
}

function startCron() {
  cron.schedule('0 6 * * *', scanExpiringBatches);
  scanExpiringBatches();
}

module.exports = { scanExpiringBatches, startCron };
