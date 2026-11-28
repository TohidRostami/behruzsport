/** npm run db:sql — writes prisma/schema.sql, the full DDL for prisma/schema.prisma. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fullSchemaSql } from "./schema-sql-lib";

const out = join(process.cwd(), "prisma/schema.sql");
writeFileSync(out, fullSchemaSql());
console.log(`✓ ${out}`);
