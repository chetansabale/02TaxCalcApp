import fs from 'fs';
import path from 'path';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'app.db');
let db;

function initSqlite() {
  const exists = fs.existsSync(DB_FILE);
  db = new (sqlite3.verbose()).Database(DB_FILE);
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      passwordHash TEXT,
      paid INTEGER DEFAULT 0,
      paymentRef TEXT
    )`);
  });
}

function getDb() {
  if (!db) initSqlite();
  return db;
}

export { getDb };
