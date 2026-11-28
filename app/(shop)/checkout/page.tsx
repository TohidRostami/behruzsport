import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/shop/checkout-flow";
import { prisma } from "@/lib/db";
import { phoneToLocal } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "تکمیل خرید", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await requireUser("/checkout");

  const [user, addresses] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, phoneNumber: true },
    }),
    prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  // Phone-only sign-ups get their number as a placeholder name — don't pre-fill that.
  const name = user?.name ?? "";
  const looksLikePhone = /^\+?[\d\s]+$/.test(name);

  return (
    <CheckoutFlow
      defaultName={looksLikePhone ? "" : name}
      defaultPhone={user?.phoneNumber ? phoneToLocal(user.phoneNumber) : ""}
      addresses={addresses.map((a) => ({
        id: a.id,
        fullName: a.fullName,
        phone: a.phone,
        landline: a.landline ?? "",
        province: a.province,
        city: a.city,
        postalCode: a.postalCode,
        addressLine: a.addressLine,
        isDefault: a.isDefault,
      }))}
    />
  );
}
