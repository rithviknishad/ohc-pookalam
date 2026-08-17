import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

/**
 * The database file. Set POOKALAM_DB_PATH to move it.
 * The default keeps the file in the project, outside the build output.
 */
const DB_PATH =
  process.env.POOKALAM_DB_PATH ?? path.join(process.cwd(), "data", "pookalam.db");

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS voters (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  github_id     INTEGER NOT NULL UNIQUE,
  username      TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  name          TEXT,
  avatar_url    TEXT,
  session_token TEXT    NOT NULL UNIQUE,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  last_seen_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS votes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  voter_id   INTEGER NOT NULL REFERENCES voters(id) ON DELETE CASCADE,
  design_id  TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE (voter_id, design_id)
);

CREATE INDEX IF NOT EXISTS votes_design_idx ON votes (design_id);
CREATE INDEX IF NOT EXISTS votes_voter_idx  ON votes (voter_id);
`;

declare global {
  // The dev server reloads modules. Keep one connection only.
  var __pookalamDb: Database.Database | undefined;
}

function connect(): Database.Database {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  // Another process can hold the file. Wait instead of a failure.
  db.pragma("busy_timeout = 5000");
  db.exec(SCHEMA);
  return db;
}

export const db: Database.Database = globalThis.__pookalamDb ?? connect();

if (process.env.NODE_ENV !== "production") {
  globalThis.__pookalamDb = db;
}
