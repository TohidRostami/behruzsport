/**
 * npm run db:migrate-to-turso
 *
 * Copies the data of your LOCAL SQLite database (prisma/dev.db by default)
 * into a Turso database. Run it once, from your own computer, before the first
 * deploy on Vercel.
 *
 *   TURSO_DATABASE_URL="libsql://behrooz-sport-xxx.turso.io" \
 *   TURSO_AUTH_TOKEN="eyJ..." \
 *   npm run db:migrate-to-turso
 *
 * (or put the two TURSO_* values in .env — just remember that while they are in
 * .env the whole app, `npm run dev` included, talks to Turso, not to dev.db.)
 *
 * What it does
 *   1. Creates any missing table / index on Turso from prisma/schema.prisma
 *      (the same thing `npm run db:apply` does), so you don't have to run that first.
 *   2. Refuses to continue if Turso already contains rows, unless you pass --replace.
 *   3. Copies the tables parents-first, in batches (each batch is one transaction),
 *      so foreign keys are never violated.
 *   4. Verifies: row counts of every table must match, and PRAGMA foreign_key_check must be clean.
 *
 * Options
 *   --from=<path|url>   source database (default: SOURCE_DATABASE_URL, DATABASE_URL, then file:./prisma/dev.db)
 *   --replace           first EMPTY the Turso tables (DESTROYS what is on Turso), then copy
 *   --skip=a,b          extra tables to leave out, by database name, e.g. --skip=order,order_item
 *   --with-sessions     also copy login sessions / verification codes / rate limits
 *                       (by default these short-lived tables are left out — everybody just logs in again)
 *   --dry-run           only report what would be copied; nothing is written (Turso is not even touched)
 *
 * The source database is only ever read.
 */
import "dotenv/config";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient, type Client, type InStatement, type Value } from "@libsql/client";
import { createTableSql, parseSchema, type TableDef } from "./schema-sql-lib";

const BATCH_SIZE = 100;
/** Short-lived data: not worth moving to production. */
const EPHEMERAL = ["session", "verification", "rate_limit"];

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const opt = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

const q = (s: string) => `"${s.replace(/"/g, '""')}"`;

function fail(message: string): never {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

/** Turns "prisma/dev.db", "./dev.db" or "file:./dev.db" into a libsql URL. */
function toSourceUrl(raw: string): string {
  if (/^(file:|libsql:|https?:|wss?:)/.test(raw)) return raw;
  return `file:${raw}`;
}

function hideSecrets(url: string) {
  return url.replace(/\/\/[^@/]*@/, "//");
}

/** Parents before children, so every INSERT finds the row it references. */
function sortParentsFirst(tables: TableDef[]): TableDef[] {
  const byName = new Map(tables.map((t) => [t.name, t]));
  const done = new Set<string>();
  const out: TableDef[] = [];
  const visit = (t: TableDef, trail: string[]) => {
    if (done.has(t.name)) return;
    if (trail.includes(t.name)) return; // self / circular reference: nothing more we can do
    for (const fk of t.foreignKeys) {
      const parent = byName.get(fk.refTable);
      if (parent && parent !== t) visit(parent, [...trail, t.name]);
    }
    done.add(t.name);
    out.push(t);
  };
  for (const t of tables) visit(t, []);
  return out;
}

async function tableNames(db: Client): Promise<Set<string>> {
  const r = await db.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'");
  return new Set(r.rows.map((row) => String(row.name)));
}

async function columnNames(db: Client, table: string): Promise<string[]> {
  const r = await db.execute(`PRAGMA table_info(${q(table)})`);
  return r.rows.map((row) => String(row.name));
}

async function count(db: Client, table: string): Promise<number> {
  const r = await db.execute(`SELECT COUNT(*) AS n FROM ${q(table)}`);
  return Number(r.rows[0].n);
}

/** Creates missing tables/indexes and adds missing columns on the target. Never drops anything. */
async function ensureSchema(target: Client, tables: TableDef[]) {
  let created = 0;
  for (const t of tables) {
    const existing = await target.execute(`PRAGMA table_info(${q(t.name)})`);
    if (existing.rows.length === 0) {
      await target.execute(createTableSql(t));
      created++;
    } else {
      const have = new Set(existing.rows.map((r) => String(r.name)));
      for (const c of t.columns) {
        if (have.has(c.name)) continue;
        const addable =
          !c.definition.includes("NOT NULL") || c.definition.includes("DEFAULT")
            ? c.definition
            : c.definition.replace(" NOT NULL", "");
        await target.execute(`ALTER TABLE ${q(t.name)} ADD COLUMN ${q(c.name)} ${addable}`);
      }
    }
    for (const index of t.indexes) await target.execute(index);
  }
  console.log(`✓ Schema ready on Turso (${created} table(s) newly created, ${tables.length} total).`);
}

async function main() {
  // ── source ────────────────────────────────────────────────────────────────
  const sourceUrl = toSourceUrl(opt("from") ?? process.env.SOURCE_DATABASE_URL ?? process.env.DATABASE_URL ?? "file:./prisma/dev.db");
  if (sourceUrl.startsWith("file:")) {
    const path = sourceUrl.slice("file:".length).split("?")[0];
    // libsql would silently CREATE an empty file at a wrong path — check first.
    if (!existsSync(resolve(path))) fail(`Source database not found: ${resolve(path)}\n  Pass the right file with --from=path/to/dev.db`);
  }

  // ── target ────────────────────────────────────────────────────────────────
  const targetUrl = process.env.TURSO_DATABASE_URL;
  const targetToken = process.env.TURSO_AUTH_TOKEN;
  const dryRun = flag("dry-run");
  if (!dryRun) {
    if (!targetUrl) fail("TURSO_DATABASE_URL is not set.\n  Example: TURSO_DATABASE_URL=\"libsql://name-org.turso.io\" TURSO_AUTH_TOKEN=\"...\" npm run db:migrate-to-turso");
    if (!targetUrl.startsWith("file:") && !targetToken) fail("TURSO_AUTH_TOKEN is not set (create one with: turso db tokens create <db-name>).");
    if (sourceUrl === targetUrl) fail("Source and target are the same database.");
  }

  console.log(`→ Source: ${hideSecrets(sourceUrl)}`);
  console.log(`→ Target: ${dryRun ? "(dry run — not touched)" : hideSecrets(targetUrl!)}${flag("replace") && !dryRun ? "   [--replace: Turso data will be erased first]" : ""}`);

  // intMode "bigint": integers are read losslessly and written back unchanged.
  const source = createClient({ url: sourceUrl, intMode: "bigint" });
  const target = dryRun ? null : createClient({ url: targetUrl!, authToken: targetToken });

  try {
    const schema = parseSchema();
    const skip = new Set([...(flag("with-sessions") ? [] : EPHEMERAL), ...(opt("skip")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [])]);
    const unknown = [...skip].filter((s) => !schema.some((t) => t.name === s));
    if (unknown.length) fail(`Unknown table name(s) in --skip: ${unknown.join(", ")}\n  Known: ${schema.map((t) => t.name).join(", ")}`);

    const ordered = sortParentsFirst(schema);
    const wanted = ordered.filter((t) => !skip.has(t.name));
    const sourceTables = await tableNames(source);
    const missingInSource = wanted.filter((t) => !sourceTables.has(t.name));
    if (missingInSource.length) {
      console.log(`! Not in the source database (skipped): ${missingInSource.map((t) => t.name).join(", ")}`);
    }
    const plan = wanted.filter((t) => sourceTables.has(t.name));
    const extra = [...sourceTables].filter((n) => !schema.some((t) => t.name === n));
    if (extra.length) console.log(`! In the source but not in schema.prisma (ignored): ${extra.join(", ")}`);
    if (skip.size) console.log(`→ Leaving out: ${[...skip].join(", ")}`);

    // ── dry run ──────────────────────────────────────────────────────────────
    if (!target) {
      console.log("\nWould copy:");
      for (const t of plan) console.log(`  ${t.name.padEnd(24)} ${await count(source, t.name)} row(s)`);
      console.log("\n(dry run — nothing was written)");
      return;
    }

    // ── schema ───────────────────────────────────────────────────────────────
    await ensureSchema(target, schema);

    // ── is the target empty? ────────────────────────────────────────────────
    const filled: string[] = [];
    for (const t of schema) {
      const n = await count(target, t.name);
      if (n > 0) filled.push(`${t.name} (${n})`);
    }
    if (filled.length) {
      if (!flag("replace")) {
        fail(
          `The Turso database already contains data:\n    ${filled.join(", ")}\n` +
            "  Nothing was changed. If you really want to overwrite it, run again with --replace.",
        );
      }
      // Children first, so no foreign key blocks the delete.
      for (const t of [...ordered].reverse()) await target.execute(`DELETE FROM ${q(t.name)}`);
      console.log(`✓ Emptied the Turso tables (${filled.length} had data).`);
    }

    // ── copy ─────────────────────────────────────────────────────────────────
    const report: { table: string; from: number; to: number }[] = [];
    for (const t of plan) {
      const sourceCols = new Set(await columnNames(source, t.name));
      const cols = t.columns.map((c) => c.name).filter((c) => sourceCols.has(c));
      if (cols.length === 0) continue;

      const rows = (await source.execute(`SELECT ${cols.map(q).join(", ")} FROM ${q(t.name)}`)).rows;
      const sql = `INSERT INTO ${q(t.name)} (${cols.map(q).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`;

      for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const batch: InStatement[] = rows.slice(i, i + BATCH_SIZE).map((row) => ({
          sql,
          args: cols.map((c) => row[c] as Value),
        }));
        // "write" = all statements of the batch in one transaction: all or nothing.
        await target.batch(batch, "write");
      }
      console.log(`  ✓ ${t.name.padEnd(24)} ${rows.length} row(s)`);
      report.push({ table: t.name, from: rows.length, to: await count(target, t.name) });
    }

    // ── verify ───────────────────────────────────────────────────────────────
    const bad = report.filter((r) => r.from !== r.to);
    const fk = await target.execute("PRAGMA foreign_key_check");
    if (bad.length) {
      fail(`Row counts differ after the copy:\n${bad.map((r) => `    ${r.table}: source ${r.from}, Turso ${r.to}`).join("\n")}`);
    }
    if (fk.rows.length) {
      fail(
        `Foreign-key check found ${fk.rows.length} broken reference(s), e.g. in table "${String(fk.rows[0].table)}" (row ${String(fk.rows[0].rowid)}).\n` +
          "  The data is copied, but the source database had rows pointing to rows that no longer exist. Fix them, then run again with --replace.",
      );
    }
    const total = report.reduce((s, r) => s + r.to, 0);
    console.log(`\n✓ Done: ${report.length} table(s), ${total} row(s) copied and verified (counts match, foreign keys OK).`);
  } finally {
    source.close();
    target?.close();
  }
}

main().catch((e) => {
  console.error("\n✗", e instanceof Error ? e.message : e);
  process.exit(1);
});
