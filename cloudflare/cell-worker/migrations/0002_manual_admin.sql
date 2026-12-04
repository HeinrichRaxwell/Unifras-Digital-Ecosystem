-- No seeded accounts, usernames, passwords or hashes in source control.
CREATE TABLE cell_admins (
  id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL, password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('owner','admin')),
  enabled INTEGER NOT NULL DEFAULT 1, auth_version INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 0, last_login TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE cell_admin_sessions (
  token_hash TEXT PRIMARY KEY, admin_id TEXT NOT NULL, auth_version INTEGER NOT NULL,
  created_at INTEGER NOT NULL, last_seen INTEGER NOT NULL, expires_at INTEGER NOT NULL,
  FOREIGN KEY(admin_id) REFERENCES cell_admins(id)
);
CREATE INDEX cell_admin_sessions_account ON cell_admin_sessions(admin_id);
CREATE TABLE cell_admin_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE cell_integration_settings (
  key TEXT PRIMARY KEY, cipher TEXT NOT NULL, iv TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 0, updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
