/**
 * npm run make-admin -- you@example.com
 * npm run make-admin -- 09121234567 --role=SUBADMIN
 *
 * Promotes an existing account (register on the site first) to ADMIN or SUBADMIN.
 */
import "dotenv/config";
import { prisma } from "../lib/db";
import { normalizeIranPhone } from "../lib/format";

async function main() {
  const args = process.argv.slice(2);
  const identifier = args.find((a) => !a.startsWith("--"));
  const roleArg = args.find((a) => a.startsWith("--role="))?.slice("--role=".length) ?? "ADMIN";

  if (!identifier) {
    console.error("Usage: npm run make-admin -- <email|mobile> [--role=ADMIN|SUBADMIN|CUSTOMER]");
    process.exit(1);
  }
  if (!["ADMIN", "SUBADMIN", "CUSTOMER"].includes(roleArg)) {
    console.error(`✗ Unknown role "${roleArg}". Use ADMIN, SUBADMIN or CUSTOMER.`);
    process.exit(1);
  }

  const isEmail = identifier.includes("@");
  const user = await prisma.user.findFirst({
    where: isEmail
      ? { email: identifier.trim().toLowerCase() }
      : { phoneNumber: normalizeIranPhone(identifier) },
  });
  if (!user) {
    console.error(`✗ No account found for "${identifier}". Register on the site first, then run this again.`);
    process.exit(1);
  }

  await prisma.user.update({ where: { id: user.id }, data: { role: roleArg as "ADMIN" | "SUBADMIN" | "CUSTOMER" } });
  console.log(`✓ ${user.name} (${user.email}) is now ${roleArg}.`);
}

main()
  .catch((e) => {
    console.error("✗", e instanceof Error ? e.message : e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
