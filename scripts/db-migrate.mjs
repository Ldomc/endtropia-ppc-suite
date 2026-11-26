// Endtropia Hub — Native PostgreSQL 16 Migration Runner
// Applies migrations/*.sql in lexical order inside individual transactions tracked in public._schema_migrations.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

async function loadDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL.trim();
  try {
    const raw = await readFile(path.join(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      if (trimmed.startsWith("DATABASE_URL=")) {
        return trimmed.slice("DATABASE_URL=".length).trim().replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // ignore missing .env.local
  }
  throw new Error("DATABASE_URL is missing in environment and .env.local");
}

async function main() {
  const databaseUrl = await loadDatabaseUrl();
  const migrationsDir = path.join(process.cwd(), "migrations");
  const files = (await readdir(migrationsDir))
    .filter((f) => f.endsWith(".sql"))
    .sort((a, b) => a.localeCompare(b));

  const pool = new pg.Pool({ connectionString: databaseUrl, max: 2 });
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS public._schema_migrations (
        filename text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    const appliedRes = await client.query("SELECT filename FROM public._schema_migrations");
    const applied = new Set(appliedRes.rows.map((r) => String(r.filename)));

    let count = 0;
    for (const filename of files) {
      if (applied.has(filename)) continue;
      const sql = await readFile(path.join(migrationsDir, filename), "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query(
          "INSERT INTO public._schema_migrations (filename) VALUES ($1)",
          [filename]
        );
        await client.query("COMMIT");
        console.log(`✓ Applied ${filename}`);
        count += 1;
      } catch (err) {
        await client.query("ROLLBACK");
        console.error(`✗ Failed ${filename}:`, err instanceof Error ? err.message : err);
        process.exitCode = 1;
        return;
      }
    }

    console.log(count === 0 ? "✓ Database schema already up to date." : `✓ Applied ${count} migration(s).`);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration runner error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
