import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import Database from 'better-sqlite3';
import { mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { env } from '../config/env.js';
import * as schema from './schema.js';

const isMemory = env.DATABASE_URL === ':memory:';
const dbPath = isMemory ? ':memory:' : resolve(env.DATABASE_URL);

if (!isMemory) {
  mkdirSync(dirname(dbPath), { recursive: true });
}

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

// __dirname is available in CJS (NodeNext without "type": "module")
// src/db → project root is ../../, dist/db → project root is ../../
const migrationsFolder = resolve(__dirname, '..', '..', 'drizzle');
migrate(db, { migrationsFolder });

export type DB = typeof db;
