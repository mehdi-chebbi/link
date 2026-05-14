import pg from "pg";

console.log("[DB] Creating pool with DATABASE_URL:", process.env.DATABASE_URL ? "(set)" : "(MISSING!)");
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

// Singleton promise — init runs exactly once, no matter how many routes call it
let initPromise: Promise<void> | null = null;

async function initDb() {
  console.log("[DB] Starting initDb...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin (
      id SERIAL PRIMARY KEY,
      username VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS "groups" (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS links (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      url TEXT NOT NULL,
      icon VARCHAR(255) DEFAULT '',
      group_id INTEGER REFERENCES "groups"(id) ON DELETE CASCADE,
      "order" INTEGER NOT NULL DEFAULT 0,
      clicks INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  console.log("[DB] Tables created, seeding admin...");
  // Seed admin if not present
  const admin = await pool.query(`SELECT id FROM admin WHERE username = 'admin'`);
  if (admin.rows.length === 0) {
    await pool.query(
      `INSERT INTO admin (username, password_hash) VALUES ($1, $2)`,
      [
        "admin",
        "$2a$12$K5yA/dgbj51z/BKC7CC6feS7l10T432m2gieEBja0.64cDuddQtba",
      ]
    );
    console.log("Admin user seeded");
  }

  console.log("Database initialized");
}

function ensureDb() {
  if (!initPromise) {
    initPromise = initDb();
  }
  return initPromise;
}

// Every query automatically waits for DB init — routes never need to call ensureDb
async function query(text: string, params?: unknown[]) {
  await ensureDb();
  console.log("[DB] query:", text.substring(0, 60).replace(/\n/g, " "));
  return pool.query(text, params);
}

export { query, pool };
