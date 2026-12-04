-- Additive migration. Existing invoices and selling prices are preserved.
ALTER TABLE products ADD COLUMN supplier_status TEXT NOT NULL DEFAULT 'inactive';
ALTER TABLE products ADD COLUMN local_enabled INTEGER NOT NULL DEFAULT 1;
ALTER TABLE products ADD COLUMN pricing_mode TEXT NOT NULL DEFAULT 'inherit';
ALTER TABLE products ADD COLUMN margin_value REAL NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN fixed_price REAL;
ALTER TABLE products ADD COLUMN version INTEGER NOT NULL DEFAULT 0;
UPDATE products SET supplier_status = status;

ALTER TABLE transactions ADD COLUMN cost_snapshot REAL;
ALTER TABLE transactions ADD COLUMN actual_cost REAL;
ALTER TABLE transactions ADD COLUMN cost_source TEXT;
ALTER TABLE transactions ADD COLUMN max_cost REAL;
ALTER TABLE transactions ADD COLUMN gateway_fee REAL;
ALTER TABLE transactions ADD COLUMN is_test INTEGER;
ALTER TABLE transactions ADD COLUMN product_name_snapshot TEXT;
ALTER TABLE transactions ADD COLUMN paid_at TEXT;
ALTER TABLE transactions ADD COLUMN fulfilled_at TEXT;

CREATE TABLE pricing_rules (
  scope TEXT PRIMARY KEY, mode TEXT NOT NULL, value REAL NOT NULL DEFAULT 0,
  rounding INTEGER NOT NULL DEFAULT 1, version INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Keep the current promotional runtime formula until an admin explicitly changes it.
INSERT INTO pricing_rules(scope,mode) VALUES ('*','legacy');

CREATE TABLE cell_audit (
  id TEXT PRIMARY KEY, actor_id TEXT, action TEXT NOT NULL,
  resource TEXT NOT NULL, before_json TEXT, after_json TEXT,
  ip TEXT, device TEXT, request_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX cell_audit_time ON cell_audit(created_at DESC);
CREATE INDEX cell_audit_actor ON cell_audit(actor_id,created_at DESC);

CREATE TABLE cell_visits (
  id TEXT PRIMARY KEY, user_id TEXT, ip TEXT, device TEXT, browser TEXT, os TEXT,
  country TEXT, path TEXT NOT NULL DEFAULT '/', pageviews INTEGER NOT NULL DEFAULT 1,
  first_seen TEXT NOT NULL DEFAULT (datetime('now')),
  last_seen TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX cell_visits_time ON cell_visits(last_seen DESC);
CREATE INDEX cell_visits_user ON cell_visits(user_id,last_seen DESC);

CREATE TABLE cell_expenses (
  id TEXT PRIMARY KEY, spent_on TEXT NOT NULL, category TEXT NOT NULL,
  description TEXT NOT NULL, amount REAL NOT NULL CHECK(amount>0),
  is_test INTEGER NOT NULL DEFAULT 0, created_by TEXT NOT NULL,
  voided_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX cell_expenses_date ON cell_expenses(spent_on);
CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY,value TEXT,updated_at TEXT);
