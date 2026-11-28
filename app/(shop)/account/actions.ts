"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma";
import { getSession } from "@/lib/session";
import { addressSchema } from "@/lib/address";
import {
  isIranMobile,
  normalizeIranPhone,
  phoneToLocal,
  toLatinDigits,
} from "@/lib/format";

type Result = { ok: true } | { ok: false; error: string };

const NOT_SIGNED_IN: Result = {
  ok: false,
  error: "ابتدا وارد حساب کاربری شوید.",
};
const MAX_ADDRESSES = 10;

/* ─────────────────────────────── profile ─────────────────────────────── */

const profileSchema = z.object({
  name: z.string().trim().min(2, "نام را وارد کنید.").max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(120)
    .refine(
      (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
      "ایمیل معتبر نیست.",
    ),
  birthDate: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "تاریخ تولد معتبر نیست."),
  usualSize: z.string().trim().max(20),
});

export async function updateProfile(input: {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  usualSize: string;
}): Promise<Result> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "اطلاعات نامعتبر است." };
  }
  const { name, email, birthDate, usualSize } = parsed.data;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, phoneNumber: true, phoneNumberVerified: true },
  });
  if (!user) return NOT_SIGNED_IN;

  const data: Prisma.UserUpdateInput = {
    name,
    usualSize: usualSize || null,
  };

  if (birthDate) {
    const d = new Date(`${birthDate}T00:00:00.000Z`);
    if (Number.isNaN(d.getTime()) || d > new Date()) {
      return { ok: false, error: "تاریخ تولد معتبر نیست." };
    }
    data.birthDate = d;
  } else {
    data.birthDate = null;
  }

  // The email is the sign-in identity. Phone-only accounts carry a
  // placeholder address; the customer may replace it with a real one, but a
  // real address can't be blanked.
  const isPlaceholderEmail = user.email.endsWith("@phone.behroozsport.local");
  if (email && email !== user.email) {
    data.email = email;
    data.emailVerified = false;
  } else if (!email && !isPlaceholderEmail) {
    return { ok: false, error: "ایمیل نمی‌تواند خالی باشد." };
  }

  // A verified phone number (confirmed by SMS code) is the account's key and
  // can't be edited here. An unverified one may be set once.
  if (!user.phoneNumberVerified) {
    const raw = toLatinDigits(String(input.phone ?? "")).trim();
    if (raw) {
      if (!isIranMobile(raw)) {
        return { ok: false, error: "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)." };
      }
      data.phoneNumber = normalizeIranPhone(raw);
    } else {
      data.phoneNumber = null;
    }
  }

  try {
    await prisma.user.update({ where: { id: session.user.id }, data });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const target = String((e.meta as { target?: unknown })?.target ?? "");
      return {
        ok: false,
        error: target.includes("phone")
          ? "این شماره موبایل برای حساب دیگری ثبت شده است."
          : "این ایمیل برای حساب دیگری ثبت شده است.",
      };
    }
    console.error("[account] updateProfile failed:", e);
    return { ok: false, error: "ذخیره انجام نشد. لطفاً دوباره تلاش کنید." };
  }
  return { ok: true };
}

/* ─────────────────────────────── addresses ─────────────────────────────── */

export async function saveAddress(
  id: string | null,
  input: unknown,
): Promise<Result> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const userId = session.user.id;

  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "آدرس نامعتبر است." };
  }
  const { isDefault, landline, ...fields } = parsed.data;
  const phone = phoneToLocal(normalizeIranPhone(fields.phone));
  const data = { ...fields, phone, landline: landline ?? null };

  try {
    await prisma.$transaction(async (tx) => {
      if (id) {
        const own = await tx.address.findFirst({
          where: { id, userId },
          select: { id: true },
        });
        if (!own) throw new Error("آدرس پیدا نشد.");
      } else if ((await tx.address.count({ where: { userId } })) >= MAX_ADDRESSES) {
        throw new Error(`حداکثر ${MAX_ADDRESSES} آدرس می‌توانید ذخیره کنید.`);
      }

      const hasOther = await tx.address.count({
        where: { userId, ...(id ? { id: { not: id } } : {}) },
      });
      // The first address is always the default.
      const makeDefault = Boolean(isDefault) || hasOther === 0;
      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }

      if (id) {
        await tx.address.update({
          where: { id },
          data: { ...data, ...(makeDefault ? { isDefault: true } : {}) },
        });
      } else {
        await tx.address.create({
          data: { ...data, userId, isDefault: makeDefault },
        });
      }
    });
  } catch (e) {
    if (e instanceof Error && !(e instanceof Prisma.PrismaClientKnownRequestError)) {
      return { ok: false, error: e.message };
    }
    console.error("[account] saveAddress failed:", e);
    return { ok: false, error: "ذخیره آدرس انجام نشد." };
  }
  return { ok: true };
}

export async function setDefaultAddress(id: string): Promise<Result> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const userId = session.user.id;

  const own = await prisma.address.findFirst({ where: { id, userId }, select: { id: true } });
  if (!own) return { ok: false, error: "آدرس پیدا نشد." };

  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
    prisma.address.update({ where: { id }, data: { isDefault: true } }),
  ]);
  return { ok: true };
}

export async function deleteAddress(id: string): Promise<Result> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const userId = session.user.id;

  const own = await prisma.address.findFirst({
    where: { id, userId },
    select: { id: true, isDefault: true },
  });
  if (!own) return { ok: false, error: "آدرس پیدا نشد." };

  // Orders keep a reference to the address they were sent to (RESTRICT), so
  // an address that has been used can't be removed outright.
  if ((await prisma.order.count({ where: { addressId: id } })) > 0) {
    return {
      ok: false,
      error: "این آدرس در سفارش‌های قبلی استفاده شده و قابل حذف نیست.",
    };
  }
  try {
    await prisma.address.delete({ where: { id } });
  } catch (e) {
    console.error("[account] deleteAddress failed:", e);
    return { ok: false, error: "حذف انجام نشد." };
  }

  if (own.isDefault) {
    const next = await prisma.address.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    });
    if (next) {
      await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }
  }
  return { ok: true };
}
