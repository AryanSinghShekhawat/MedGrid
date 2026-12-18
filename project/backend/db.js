// backend/db.js
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const db = new DatabaseSync(path.join(__dirname, 'medgrid.db'));
db.exec('PRAGMA journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS phc (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    district TEXT NOT NULL,
    population INTEGER NOT NULL,
    officer TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS drug (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS stock_batch (
    id TEXT PRIMARY KEY,
    phc_id TEXT NOT NULL,
    drug_id TEXT NOT NULL,
    batch_no TEXT NOT NULL,
    stock INTEGER NOT NULL,
    min_threshold INTEGER NOT NULL,
    expiry TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS transfer_batch (
    id TEXT PRIMARY KEY,
    drug_id TEXT NOT NULL,
    batch_no TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    from_phc_id TEXT NOT NULL,
    to_phc_id TEXT NOT NULL,
    expiry TEXT NOT NULL,
    dispatched INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS disease_surveillance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phc_id TEXT NOT NULL,
    disease TEXT NOT NULL,
    report_date TEXT NOT NULL,
    cases INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS redistribution_alert (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_phc TEXT NOT NULL,
    to_phc TEXT,
    drug_id TEXT NOT NULL,
    batch_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

module.exports = db;