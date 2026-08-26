import { Pool } from "pg";

declare global {
  var __qrPool: Pool | undefined;
  var __qrSchemaReady: Promise<void> | undefined;
}

function createPool(): Pool {
  const rawConnectionString = process.env.DATABASE_URL;
  if (!rawConnectionString) {
    throw new Error(
      "DATABASE_URL n'est pas défini. Copie .env.example vers .env.local et renseigne ta base Postgres."
    );
  }

  const needsSsl =
    !rawConnectionString.includes("localhost") &&
    !rawConnectionString.includes("127.0.0.1");

  // Strip sslmode from the URL and drive SSL exclusively via the `ssl`
  // option below — otherwise pg-connection-string parses `sslmode=require`
  // (the default on Neon/Vercel Postgres URLs) and emits a deprecation
  // warning on every connection.
  const url = new URL(rawConnectionString);
  url.searchParams.delete("sslmode");

  return new Pool({
    connectionString: url.toString(),
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
  });
}

export function getPool(): Pool {
  if (!global.__qrPool) {
    global.__qrPool = createPool();
  }
  return global.__qrPool;
}

async function ensureSchema(): Promise<void> {
  const pool = getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS qrcodes (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      label TEXT NOT NULL DEFAULT '',
      target_url TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

export async function withSchema<T>(fn: () => Promise<T>): Promise<T> {
  if (!global.__qrSchemaReady) {
    global.__qrSchemaReady = ensureSchema();
  }
  await global.__qrSchemaReady;
  return fn();
}
