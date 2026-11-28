"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma";
import { getSession } from "@/lib/session";
import { normalizeContact } from "@/lib/audience";
import {
  isIranMobile,
  normalizeIranPhone,
  phoneToLocal,
  toLatinDigits,
} from "@/lib/format";
import { searchProducts } from "@/lib/queries/products";
import type { ProductDTO } from "@/lib/types";

export async function searchProductsAction(
  query: string,
): Promise<ProductDTO[]> {
  return searchProducts(query);
}

/* ───────────────────────────── newsletter ───────────────────────────── */

export type ActionResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

export async function subscribeNewsletter(
  value: string,
): Promise<ActionResult<{ message: string }>> {
  const contact = normalizeContact(String(value ?? ""));
  if (!contact) {
    return { ok: false, error: "ایمیل یا شماره موبایل معتبر وارد کنید." };
  }
  try {
    await prisma.newsletterSubscriber.create({ data: { contact } });
  } catch (e) {
    // Already subscribed — treat as success so the form never leaks who is on the list.
    if (
      !(e instanceof Prisma.PrismaClientKnownRequestError) ||
      e.code !== "P2002"
    ) {
      console.error("[newsletter] failed:", e);
      return { ok: false, error: "ثبت انجام نشد. لطفاً دوباره تلاش کنید." };
    }
  }
  return { ok: true, message: "عضویت شما ثبت شد. ممنون!" };
}

/* ───────────────────────────── wishlist ───────────────────────────── */

export async function getWishlistIds(): Promise<string[]> {
  const session = await getSession();
  if (!session) return [];
  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    select: { productId: true },
  });
  return rows.map((r) => r.productId);
}

export async function toggleWishlist(
  productId: string,
): Promise<ActionResult<{ liked: boolean }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "ابتدا وارد حساب کاربری شوید." };
  if (typeof productId !== "string" || !productId || productId.length > 64) {
    return { ok: false, error: "محصول نامعتبر است." };
  }
  const userId = session.user.id;
  try {
    const removed = await prisma.wishlistItem.deleteMany({
      where: { userId, productId },
    });
    if (removed.count > 0) return { ok: true, liked: false };

    const product = await prisma.product.findFirst({
      where: { id: productId, isPublished: true, isArchived: false },
      select: { id: true },
    });
    if (!product) return { ok: false, error: "محصول پیدا نشد." };
    await prisma.wishlistItem.create({ data: { userId, productId } });
    return { ok: true, liked: true };
  } catch (e) {
    // A double click can race two creates; the unique index keeps one.
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return { ok: true, liked: true };
    }
    console.error("[wishlist] failed:", e);
    return { ok: false, error: "ذخیره انجام نشد." };
  }
}

/* ───────────────────────────── contact form ───────────────────────────── */

const contactSchema = z.object({
  name: z.string().trim().min(2, "نام خود را وارد کنید.").max(80),
  phone: z
    .string()
    .trim()
    .refine((v) => isIranMobile(v), "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)."),
  subject: z.string().trim().min(1, "موضوع را انتخاب کنید.").max(80),
  message: z
    .string()
    .trim()
    .min(10, "پیام را کمی کامل‌تر بنویسید.")
    .max(2000, "پیام بیش از حد طولانی است."),
});

export async function sendContactMessage(input: {
  name: string;
  phone: string;
  subject: string;
  message: string;
  /** Honeypot: real visitors never see or fill this field. */
  website?: string;
}): Promise<ActionResult> {
  // Bots fill every field. Pretend it worked and store nothing.
  if (input.website) return { ok: true };

  const parsed = contactSchema.safeParse({
    name: input.name,
    phone: toLatinDigits(String(input.phone ?? "")),
    subject: input.subject,
    message: input.message,
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "اطلاعات نامعتبر است.",
    };
  }
  const data = { ...parsed.data, phone: phoneToLocal(normalizeIranPhone(parsed.data.phone)) };

  const recent = await prisma.contactMessage.count({
    where: {
      phone: data.phone,
      createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) },
    },
  });
  if (recent >= 5) {
    return {
      ok: false,
      error: "تعداد پیام‌های شما زیاد است؛ لطفاً کمی بعد دوباره تلاش کنید.",
    };
  }

  await prisma.contactMessage.create({ data });
  return { ok: true };
}
