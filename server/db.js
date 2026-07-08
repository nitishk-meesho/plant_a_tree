import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// DB_PATH lets a deployment point this at a mounted persistent volume
// (e.g. Fly.io) instead of the app directory, which most hosts wipe on redeploy.
const db = new Database(process.env.DB_PATH || path.join(__dirname, 'store.db'));

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT NOT NULL,
    image_emoji TEXT NOT NULL,
    requires_prescription INTEGER NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 100
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    customer_name TEXT NOT NULL,
    address TEXT NOT NULL,
    total REAL NOT NULL,
    payment_status TEXT NOT NULL,
    card_last4 TEXT,
    prescription_file TEXT
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    name TEXT NOT NULL,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    avatar_emoji TEXT NOT NULL DEFAULT '🧑',
    cohort_active_days INTEGER,
    goal_days INTEGER,
    decay_days INTEGER
  );

  CREATE TABLE IF NOT EXISTS sapling_state (
    user_id INTEGER PRIMARY KEY REFERENCES users(id),
    current_streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    current_stage TEXT NOT NULL DEFAULT 'seed',
    plant_status TEXT NOT NULL DEFAULT 'healthy',
    last_watered_date TEXT,
    total_trees_planted_via_milestones INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS watering_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    watered_date TEXT NOT NULL,
    UNIQUE(user_id, watered_date)
  );

  CREATE TABLE IF NOT EXISTS community_stats (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    trees_planted INTEGER NOT NULL DEFAULT 0
  );
`);

// users table may already exist from before these columns were added.
const userColumns = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
if (!userColumns.includes('cohort_active_days')) {
  db.exec('ALTER TABLE users ADD COLUMN cohort_active_days INTEGER');
}
if (!userColumns.includes('goal_days')) {
  db.exec('ALTER TABLE users ADD COLUMN goal_days INTEGER');
}
if (!userColumns.includes('decay_days')) {
  db.exec('ALTER TABLE users ADD COLUMN decay_days INTEGER');
}

export default db;
