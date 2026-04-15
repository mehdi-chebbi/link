import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

async function query(text: string, params?: unknown[]) {
  return pool.query(text, params);
}

export async function initDb() {
  await query(`
    CREATE TABLE IF NOT EXISTS admin (
      id SERIAL PRIMARY KEY,
      username VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS "groups" (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await query(`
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

  // Seed admin if not present
  const admin = await query(`SELECT id FROM admin WHERE username = 'admin'`);
  if (admin.rows.length === 0) {
    await query(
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

export { query, pool };
