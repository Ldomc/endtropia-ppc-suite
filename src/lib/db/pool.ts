// Endtropia Hub — Native PostgreSQL 16 Connection Pool & RLS Transaction Runner
// Configures PostgREST-compatible type parsers and enforces per-transaction RLS via SET LOCAL ROLE

import pg from "pg";

let parsersConfigured = false;

function configurePgTypeParsers(): void {
  if (parsersConfigured) return;
  parsersConfigured = true;
  // 1184: TIMESTAMPTZ -> ISO-8601 string
  pg.types.setTypeParser(1184, (val: string) => new Date(val).toISOString());
  // 1114: TIMESTAMP -> raw string
  pg.types.setTypeParser(1114, (val: string) => val);
  // 1700: NUMERIC -> JS number
  pg.types.setTypeParser(1700, (val: string) => parseFloat(val));
  // 20: INT8 / BIGINT -> JS number
  pg.types.setTypeParser(20, (val: string) => Number(val));
}

const globalForPg = globalThis as typeof globalThis & {
  __endtropiaPgPool?: pg.Pool;
};

export function getPgPool(): pg.Pool {
  configurePgTypeParsers();
  if (globalForPg.__endtropiaPgPool) {
    return globalForPg.__endtropiaPgPool;
  }

  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("Missing DATABASE_URL environment variable for PostgreSQL connection.");
  }

  const pool = new pg.Pool({
    connectionString,
    max: 15,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

  if (process.env.NODE_ENV !== "production") {
    globalForPg.__endtropiaPgPool = pool;
  }
  return pool;
}

export type DbAuthMode =
  | { role: "admin" }
  | { role: "authenticated"; userId: string | null };

export interface DbQueryable {
  query: <R extends pg.QueryResultRow = Record<string, unknown>>(
    text: string,
    values?: unknown[]
  ) => Promise<pg.QueryResult<R>>;
}

/**
 * Executes database operations either directly as server admin or inside a transaction
 * with `SET LOCAL ROLE authenticated` and `app.current_user_id` bound for Postgres RLS.
 */
export async function runWithDbMode<T>(
  mode: DbAuthMode,
  fn: (client: DbQueryable) => Promise<T>
): Promise<T> {
  const pool = getPgPool();
  if (mode.role === "admin") {
    return fn(pool);
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL ROLE authenticated");
    await client.query("SELECT set_config('app.current_user_id', $1, true)", [mode.userId ?? ""]);
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
