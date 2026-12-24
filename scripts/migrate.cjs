const { Pool } = require('pg');

async function migrate() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000 });
  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(962513780)');
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          email text NOT NULL UNIQUE,
          salt text NOT NULL,
          password_hash text NOT NULL
        );
        CREATE TABLE IF NOT EXISTS sessions (
          token_hash text PRIMARY KEY,
          user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          expires_at timestamptz NOT NULL
        );
        CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions (expires_at);
        CREATE TABLE IF NOT EXISTS expenses (
          id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          title text NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
          amount integer NOT NULL CHECK (amount BETWEEN 1 AND 999999999),
          category text NOT NULL CHECK (category IN ('Food', 'Transport', 'Shopping', 'Bills', 'Other')),
          spent_on date NOT NULL
        );
        CREATE INDEX IF NOT EXISTS expenses_by_user ON expenses (user_id, spent_on DESC, id DESC);
        DELETE FROM sessions WHERE expires_at <= now();
      `);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
}

migrate().catch(error => {
  console.error('Database initialization failed:', error.message);
  process.exitCode = 1;
});
