import pg from "pg";

const DATABASE = process.env.DATABASE || "postgresql://localhost:5432/a50passos";

const pool = new pg.Pool({ connectionString: DATABASE, connectionTimeoutMillis: 10_000 });

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS houses (
        id TEXT PRIMARY KEY,
        type SMALLINT NOT NULL CHECK (type IN (0, 1, 2)),
        title TEXT NOT NULL,
        address TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        tip TEXT NOT NULL DEFAULT '',
        wc INTEGER NOT NULL,
        available BOOLEAN NOT NULL DEFAULT true,
        suite BOOLEAN NOT NULL DEFAULT false,
        elevator BOOLEAN NOT NULL DEFAULT false,
        dinningroom BOOLEAN NOT NULL DEFAULT false,
        balcony BOOLEAN NOT NULL DEFAULT false,
        gardin BOOLEAN NOT NULL DEFAULT false,
        images TEXT[] NOT NULL DEFAULT '{}',
        published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await client.query(`
      ALTER TABLE houses ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_houses_published_at ON houses (published_at DESC)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_houses_type_published_at ON houses (type, published_at DESC)
    `);

    await client.query(`
      DROP TABLE IF EXISTS temporary_photos
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS meta (
        id SMALLINT PRIMARY KEY CHECK (id = 1),
        managed INTEGER NOT NULL DEFAULT 0
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS session (
        sid VARCHAR NOT NULL COLLATE "default",
        sess JSON NOT NULL,
        expire TIMESTAMP(6) NOT NULL,
        PRIMARY KEY (sid)
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_session_expire ON session (expire)
    `);

    const result = await client.query(
      "INSERT INTO meta (id, managed) VALUES (1, 0) ON CONFLICT (id) DO NOTHING"
    );

    if (result.rowCount === 1) {
      console.log("Meta seeded");
    }

    console.log("Database migration complete");
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
