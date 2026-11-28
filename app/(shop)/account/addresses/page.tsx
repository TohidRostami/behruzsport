import type { Metadata } from "next";
import { AddressManager } from "@/components/account/address-manager";
import { listAddressesForUser } from "@/lib/queries/addresses";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "آدرس‌ها", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const session = await requireUser("/account/addresses");
  const addresses = await listAddressesForUser(session.user.id);
  const name = /^\+?[\d\s]+$/.test(session.user.name ?? "") ? "" : session.user.name;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="border-b border-line pb-6 font-heading text-2xl font-semibold lg:text-[32px]">آدرس‌های من</h1>
      <AddressManager
        defaultName={name}
        addresses={addresses.map((a) => ({
          id: a.id,
          fullName: a.fullName,
          phone: a.phone,
          province: a.province,
          city: a.city,
          postalCode: a.postalCode,
          addressLine: a.addressLine,
          isDefault: a.isDefault,
        }))}
      />
    </div>
  );
}
