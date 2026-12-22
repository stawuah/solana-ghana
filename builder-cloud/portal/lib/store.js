import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

// Two backends share one set of queries. Hosted deployments use Postgres
// (DATABASE_URL); local development falls back to a SQLite file, so the portal
// runs with no setup. Queries use `?` placeholders and unqualified table names.
const TABLES = 'users|sessions|devices|oauth|resets|limits';
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, github_id TEXT UNIQUE, github_login TEXT, connected_at INTEGER, created_at INTEGER NOT NULL, track TEXT)',
  'CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS devices (hash TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, user_id TEXT REFERENCES users(id), expires INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS oauth (hash TEXT PRIMARY KEY, session_hash TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id), verifier TEXT NOT NULL, code TEXT NOT NULL, expires INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS resets (hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)',
];

// The website keeps its own tables in the same database, so the portal's live in
// a separate schema. Names are qualified in the query because pooled connections
// do not keep a search_path between statements.
export function toPostgres(sql) {
  let n = 0;
  return sql
    .replace(new RegExp(`\\b(FROM|INTO|UPDATE|JOIN|REFERENCES|EXISTS) (${TABLES})\\b`, 'g'), '$1 builder_cloud.$2')
    .replace(/\?/g, () => `$${++n}`);
}

async function openPostgres(connectionString) {
  const { default: pg } = await import('pg');
  const local = ['localhost', '127.0.0.1'].includes(new URL(connectionString).hostname);
  const pool = new pg.Pool({ connectionString, ssl: local ? false : { rejectUnauthorized: true }, max: 5, connectionTimeoutMillis: 10_000 });
  // An idle connection dropped by the server must not crash the process.
  pool.on('error', (error) => console.error('[store] idle connection failed', error.message));
  try {
    await pool.query('CREATE SCHEMA IF NOT EXISTS builder_cloud');
    for (const sql of SCHEMA) await pool.query(toPostgres(sql));
  } catch (error) { await pool.end(); throw error; }
  return {
    get: async (sql, params) => (await pool.query(toPostgres(sql), params)).rows[0],
    run: async (sql, params) => (await pool.query(toPostgres(sql), params)).rowCount,
    close: () => pool.end(),
  };
}

async function openSqlite() {
  // Render's disk is wiped on every restart, which would silently delete accounts.
  if (process.env.RENDER) throw new Error('DATABASE_URL must be set on Render');
  const { DatabaseSync } = await import('node:sqlite');
  const path = resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH || './data/portal.sqlite');
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(path);
  database.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; ${SCHEMA.join(';')};`);
  // Databases created before tracks existed.
  if (!database.prepare('PRAGMA table_info(users)').all().some((c) => c.name === 'track')) database.exec('ALTER TABLE users ADD COLUMN track TEXT');
  return {
    get: async (sql, params) => database.prepare(sql).get(...params),
    run: async (sql, params) => Number(database.prepare(sql).run(...params).changes),
    close: async () => database.close(),
  };
}

const cache = globalThis;
function store() {
  if (!cache.__sgbcStore) {
    const url = process.env.DATABASE_URL;
    cache.__sgbcStore = url ? openPostgres(url) : openSqlite();
    // Let the next request retry instead of caching a failed connection.
    cache.__sgbcStore.catch(() => { cache.__sgbcStore = undefined; });
  }
  return cache.__sgbcStore;
}

export const get = async (sql, ...params) => (await store()).get(sql, params);
export const run = async (sql, ...params) => (await store()).run(sql, params);
export const close = async () => { const open = cache.__sgbcStore; cache.__sgbcStore = undefined; if (open) await (await open).close(); };
export const isDuplicate = (error) => error.code === '23505' || String(error.message).includes('UNIQUE');
