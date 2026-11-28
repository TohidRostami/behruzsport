/**
 * npm run db:apply — creates / updates the tables of the database in use:
 * Turso when TURSO_DATABASE_URL is set, otherwise the local SQLite file.
 *
 * Safe to run again at any time. Tables and indexes use IF NOT EXISTS, and a
 * column added to schema.prisma later is added with ALTER TABLE ADD COLUMN.
 * Nothing is ever dropped or rewritten — destructive changes (removing or
 * renaming a column) must be written and reviewed by hand.
 */
import "dotenv/config";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createClient } from "@libsql/client";
import { createTableSql, parseSchema } from "./schema-sql-lib";

async function main() {
  const remote = process.env.TURSO_DATABASE_URL;
  const url = remote ?? process.env.DATABASE_URL ?? "file:./prisma/dev.db";
  if (!remote && url.startsWith("file:")) {
    const path = url.slice("file:".length);
    if (path && path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  }
  const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  console.log(`→ ${remote ? "Turso" : "SQLite"}: ${url.replace(/\/\/.*@/, "//")}`);

  const tables = parseSchema();
  let created = 0;
  let altered = 0;

  for (const t of tables) {
    const existing = await db.execute(`PRAGMA table_info(${JSON.stringify(t.name)})`);
    if (existing.rows.length === 0) {
      await db.execute(createTableSql(t));
      created++;
      console.log(`  + table ${t.name}`);
    } else {
      const have = new Set(existing.rows.map((r) => String(r.name)));
      for (const c of t.columns) {
        if (have.has(c.name)) continue;
        // SQLite can't add a NOT NULL column without a default to a table that has rows.
        const addable =
          !c.definition.includes("NOT NULL") || c.definition.includes("DEFAULT")
            ? c.definition
            : c.definition.replace(" NOT NULL", "");
        await db.execute(`ALTER TABLE ${JSON.stringify(t.name)} ADD COLUMN ${JSON.stringify(c.name)} ${addable}`);
        altered++;
        console.log(`  ~ ${t.name}.${c.name}`);
      }
    }
    for (const index of t.indexes) await db.execute(index);
  }

  console.log(`✓ done — ${created} table(s) created, ${altered} column(s) added, ${tables.length} total.`);
  db.close();
}

main().catch((e) => {
  console.error("✗", e instanceof Error ? e.message : e);
  process.exit(1);
});
