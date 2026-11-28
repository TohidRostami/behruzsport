/**
 * Builds SQLite DDL straight from prisma/schema.prisma.
 *
 * Why not `prisma db push` / `prisma migrate diff`? Turso (libSQL) is not
 * supported by `db push`, and `migrate diff` needs Prisma's schema-engine
 * binary, which isn't available in every environment (CI sandboxes, locked-down
 * networks). This reads the schema text itself — it understands exactly the
 * constructs this project uses: models, enums, @id, @unique, @default,
 * @map/@@map, @@index, @@unique and @relation(fields, references, onDelete).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

type Column = {
  name: string;
  /** SQL column definition without the name, e.g. `TEXT NOT NULL DEFAULT 'x'`. */
  definition: string;
};

type ForeignKey = {
  columns: string[];
  refTable: string;
  refColumns: string[];
  onDelete: string;
  onUpdate: string;
};

export type TableDef = {
  name: string;
  columns: Column[];
  primaryKey: string[];
  foreignKeys: ForeignKey[];
  /** `CREATE [UNIQUE] INDEX IF NOT EXISTS …` statements. */
  indexes: string[];
};

const SCALAR_SQL: Record<string, string> = {
  String: "TEXT",
  Int: "INTEGER",
  BigInt: "BIGINT",
  Boolean: "BOOLEAN",
  DateTime: "DATETIME",
  Float: "REAL",
  Decimal: "DECIMAL",
  Json: "JSONB",
  Bytes: "BLOB",
};

const ACTIONS: Record<string, string> = {
  Cascade: "CASCADE",
  Restrict: "RESTRICT",
  SetNull: "SET NULL",
  NoAction: "NO ACTION",
  SetDefault: "SET DEFAULT",
};

const q = (s: string) => `"${s}"`;

function stripComments(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      const i = line.indexOf("//");
      return i === -1 ? line : line.slice(0, i);
    })
    .join("\n");
}

function listArg(text: string): string[] {
  return text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function sqlDefault(raw: string, type: string, enums: Map<string, string[]>): string | null {
  const v = raw.trim();
  if (/^(cuid|uuid|autoincrement|dbgenerated)\(/.test(v)) return null;
  if (v === "now()") return "CURRENT_TIMESTAMP";
  if (v === "true") return "1";
  if (v === "false") return "0";
  if (/^-?\d+(\.\d+)?$/.test(v)) return v;
  const str = v.match(/^"(.*)"$/);
  if (str) return `'${str[1].replace(/'/g, "''")}'`;
  if (enums.has(type)) return `'${v}'`;
  return null;
}

export function parseSchema(schemaPath = join(process.cwd(), "prisma/schema.prisma")): TableDef[] {
  const text = stripComments(readFileSync(schemaPath, "utf8"));

  const enums = new Map<string, string[]>();
  const models: { name: string; body: string[] }[] = [];
  const blockRe = /^(model|enum)\s+(\w+)\s*\{([\s\S]*?)^\}/gm;
  for (const m of text.matchAll(blockRe)) {
    const lines = m[3].split("\n").map((l) => l.trim()).filter(Boolean);
    if (m[1] === "enum") enums.set(m[2], lines);
    else models.push({ name: m[2], body: lines });
  }
  const modelNames = new Set(models.map((m) => m.name));

  // First pass: table name per model (for relation targets).
  const tableOf = new Map<string, string>();
  for (const m of models) {
    const map = m.body.join("\n").match(/@@map\("([^"]+)"\)/);
    tableOf.set(m.name, map ? map[1] : m.name);
  }
  // Column name per (model, field).
  const columnOf = new Map<string, string>();
  for (const m of models) {
    for (const line of m.body) {
      const f = line.match(/^(\w+)\s+(\w+)(\[\])?(\?)?\s*(.*)$/);
      if (!f || line.startsWith("@@")) continue;
      const map = f[5].match(/@map\("([^"]+)"\)/);
      columnOf.set(`${m.name}.${f[1]}`, map ? map[1] : f[1]);
    }
  }
  const col = (model: string, field: string) => columnOf.get(`${model}.${field}`) ?? field;

  const tables: TableDef[] = [];
  for (const m of models) {
    const table = tableOf.get(m.name)!;
    const def: TableDef = { name: table, columns: [], primaryKey: [], foreignKeys: [], indexes: [] };
    const uniqueFields: string[] = [];

    for (const line of m.body) {
      if (line.startsWith("@@")) {
        const idx = line.match(/^@@(index|unique)\(\[([^\]]+)\]/);
        if (idx) {
          const cols = listArg(idx[2]).map((f) => col(m.name, f));
          const unique = idx[1] === "unique";
          const name = `${table}_${cols.join("_")}_${unique ? "key" : "idx"}`;
          def.indexes.push(
            `CREATE ${unique ? "UNIQUE " : ""}INDEX IF NOT EXISTS ${q(name)} ON ${q(table)}(${cols.map(q).join(", ")})`,
          );
        }
        const pk = line.match(/^@@id\(\[([^\]]+)\]/);
        if (pk) def.primaryKey = listArg(pk[1]).map((f) => col(m.name, f));
        continue;
      }

      const f = line.match(/^(\w+)\s+(\w+)(\[\])?(\?)?\s*(.*)$/);
      if (!f) continue;
      const [, field, type, isList, isOptional, attrs] = f;

      if (modelNames.has(type)) {
        // A relation field: only the side that declares `fields:` owns a foreign key.
        const rel = attrs.match(/@relation\(([^)]*)\)/);
        const fields = rel?.[1].match(/fields:\s*\[([^\]]*)\]/);
        const refs = rel?.[1].match(/references:\s*\[([^\]]*)\]/);
        if (fields && refs) {
          const onDelete = rel![1].match(/onDelete:\s*(\w+)/)?.[1];
          const onUpdate = rel![1].match(/onUpdate:\s*(\w+)/)?.[1];
          // Prisma's defaults: optional relation → SetNull, required → Restrict; updates cascade.
          const localFields = listArg(fields[1]);
          const optional = localFields.every((lf) =>
            new RegExp(`^${lf}\\s+\\w+\\?`, "m").test(m.body.join("\n")),
          );
          def.foreignKeys.push({
            columns: localFields.map((lf) => col(m.name, lf)),
            refTable: tableOf.get(type)!,
            refColumns: listArg(refs[1]).map((rf) => col(type, rf)),
            onDelete: ACTIONS[onDelete ?? (optional ? "SetNull" : "Restrict")],
            onUpdate: ACTIONS[onUpdate ?? "Cascade"],
          });
        }
        continue;
      }
      if (isList) continue;

      const sqlType = SCALAR_SQL[type] ?? (enums.has(type) ? "TEXT" : null);
      if (!sqlType) throw new Error(`Unsupported type "${type}" on ${m.name}.${field}`);

      const name = col(m.name, field);
      let definition = sqlType;
      if (!isOptional) definition += " NOT NULL";
      const dflt = attrs.match(/@default\(((?:[^()]|\([^)]*\))*)\)/);
      if (dflt) {
        const value = sqlDefault(dflt[1], type, enums);
        if (value !== null) definition += ` DEFAULT ${value}`;
      }
      if (/@id\b/.test(attrs)) def.primaryKey = [name];
      if (/@unique\b/.test(attrs)) uniqueFields.push(name);
      def.columns.push({ name, definition });
    }

    for (const c of uniqueFields) {
      def.indexes.unshift(
        `CREATE UNIQUE INDEX IF NOT EXISTS ${q(`${table}_${c}_key`)} ON ${q(table)}(${q(c)})`,
      );
    }
    tables.push(def);
  }
  return tables;
}

export function createTableSql(t: TableDef): string {
  const parts = t.columns.map((c) => `  ${q(c.name)} ${c.definition}`);
  if (t.primaryKey.length) parts.push(`  PRIMARY KEY (${t.primaryKey.map(q).join(", ")})`);
  for (const fk of t.foreignKeys) {
    parts.push(
      `  FOREIGN KEY (${fk.columns.map(q).join(", ")}) REFERENCES ${q(fk.refTable)}(${fk.refColumns
        .map(q)
        .join(", ")}) ON DELETE ${fk.onDelete} ON UPDATE ${fk.onUpdate}`,
    );
  }
  return `CREATE TABLE IF NOT EXISTS ${q(t.name)} (\n${parts.join(",\n")}\n)`;
}

/** Everything needed from scratch, as one script (for reference / `turso db shell`). */
export function fullSchemaSql(tables = parseSchema()): string {
  return (
    tables
      .flatMap((t) => [createTableSql(t) + ";", ...t.indexes.map((i) => i + ";")])
      .join("\n\n") + "\n"
  );
}
