import type { Metadata } from "next";
import { ProfileForm } from "@/components/account/profile-form";
import { prisma } from "@/lib/db";
import { phoneToLocal } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "اطلاعات حساب", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await requireUser("/account/profile");
  const [user, sizes] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: session.user.id } }),
    prisma.size.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true } }),
  ]);

  const placeholderEmail = user.email.endsWith("@phone.behroozsport.local");
  const placeholderName = /^\+?[\d\s]+$/.test(user.name);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="border-b border-line pb-6 font-heading text-2xl font-semibold lg:text-[32px]">اطلاعات حساب</h1>
      <ProfileForm
        sizes={sizes.map((s) => s.name)}
        initial={{
          name: placeholderName ? "" : user.name,
          email: placeholderEmail ? "" : user.email,
          phone: user.phoneNumber ? phoneToLocal(user.phoneNumber) : "",
          phoneLocked: user.phoneNumberVerified,
          birthDate: user.birthDate ? user.birthDate.toISOString().slice(0, 10) : "",
          usualSize: user.usualSize ?? "",
        }}
      />
    </div>
  );
}
