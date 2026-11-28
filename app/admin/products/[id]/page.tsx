import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, ExternalLink, Pencil } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getProductForEdit } from "@/lib/queries/admin-products";
import { formatToman, toPersianDigits } from "@/lib/format";
import { formatTehranJalaliDateTime } from "@/lib/iran-time";
import type { ProductDetailDTO } from "@/lib/types";

export const metadata: Metadata = { title: "جزئیات محصول | پنل مدیریت" };

type AdminProductDetail = ProductDetailDTO & {
  costPrice: number;
  isArchived: boolean;
  sku: string | null;
  createdAt: Date;
  updatedAt: Date;
};

function Field({
  label,
  children,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "flex flex-col gap-1 sm:col-span-2" : "flex flex-col gap-1"}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="whitespace-pre-line text-sm leading-7">{children}</dd>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "good" | "bad";
}) {
  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={
          "mt-2 text-xl font-bold " +
          (tone === "bad" ? "text-sale" : tone === "good" ? "text-success" : "")
        }
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default async function AdminProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = (await getProductForEdit(id)) as AdminProductDetail | null;
  if (!product) notFound();

  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const profitPerUnit = product.price - product.costPrice;
  const hasCost = product.costPrice > 0;
  const marginPercent = hasCost ? Math.round((profitPerUnit / product.costPrice) * 100) : null;

  // Stock grouped per color; variants with no color (simple products) go in one "بدون رنگ" group.
  const groups = new Map<
    string,
    { name: string; hex: string | null; images: string[]; rows: { size: string; stock: number }[] }
  >();
  for (const color of product.colors) {
    groups.set(color.id, {
      name: color.name,
      hex: color.hexValue,
      images: product.images.filter((i) => i.colorId === color.id).map((i) => i.url),
      rows: [],
    });
  }
  const noColorKey = "__none__";
  for (const v of product.variants) {
    const key = v.colorId && groups.has(v.colorId) ? v.colorId : noColorKey;
    if (!groups.has(key)) {
      groups.set(key, {
        name: "بدون رنگ",
        hex: null,
        images: product.images.filter((i) => !i.colorId).map((i) => i.url),
        rows: [],
      });
    }
    groups.get(key)!.rows.push({ size: v.size?.name ?? "بدون سایز", stock: v.stock });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <Link
            href="/admin/products"
            className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowRight className="size-4" />
            بازگشت به محصولات
          </Link>
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant={product.isPublished ? "default" : "outline"}>
              {product.isPublished ? "منتشرشده" : "پیش‌نویس"}
            </Badge>
            {product.isFeatured && <Badge variant="accent">ویژه</Badge>}
            {product.isNew && <Badge variant="secondary">جدید</Badge>}
            {product.isArchived && <Badge variant="destructive">بایگانی‌شده</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {product.isPublished && !product.isArchived && (
            <Button variant="outline" asChild>
              <Link href={`/products/${product.slug}`} target="_blank">
                <ExternalLink className="size-4" />
                مشاهده در فروشگاه
              </Link>
            </Button>
          )}
          <Button asChild>
            <Link href={`/admin/products/${product.id}/edit`}>
              <Pencil className="size-4" />
              ویرایش
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="موجودی کل"
          value={totalStock > 0 ? `${toPersianDigits(totalStock)} عدد` : "ناموجود"}
          tone={totalStock > 0 ? undefined : "bad"}
          hint={`${toPersianDigits(product.variants.length)} ردیف رنگ و سایز`}
        />
        <Stat
          label="قیمت خرید فروشگاه"
          value={hasCost ? formatToman(product.costPrice) : "ثبت نشده"}
          tone={hasCost ? undefined : "bad"}
        />
        <Stat label="قیمت فروش فروشگاه" value={formatToman(product.price)} />
        <Stat
          label="سود هر عدد"
          value={hasCost ? formatToman(profitPerUnit) : "—"}
          tone={!hasCost ? undefined : profitPerUnit < 0 ? "bad" : "good"}
          hint={marginPercent === null ? undefined : `${toPersianDigits(marginPercent)}٪ نسبت به قیمت خرید`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-lg border border-border p-6 lg:col-span-2">
          <h2 className="mb-4 text-sm font-medium">مشخصات محصول</h2>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <Field label="نام محصول">{product.name}</Field>
            <Field label="دسته‌بندی">{product.category.title}</Field>
            <Field label="اسلاگ (آدرس صفحه)">
              <span dir="ltr" className="font-mono text-xs">
                {product.slug}
              </span>
            </Field>
            <Field label="کد کالا (SKU)">
              {product.sku ? (
                <span dir="ltr" className="font-mono text-xs">
                  {product.sku}
                </span>
              ) : (
                "—"
              )}
            </Field>
            <Field label="قیمت قبل از تخفیف">
              {product.compareAtPrice ? formatToman(product.compareAtPrice) : "—"}
            </Field>
            <Field label="وضعیت نمایش">
              {product.isPublished ? "منتشرشده در فروشگاه" : "پیش‌نویس (در فروشگاه دیده نمی‌شود)"}
            </Field>
            <Field label="توضیحات" wide>
              {product.description}
            </Field>
            <Field label="جنس و نگهداری" wide>
              {product.materialCare || "—"}
            </Field>
            <Field label="عنوان سئو">{product.metaTitle || "—"}</Field>
            <Field label="توضیح سئو">{product.metaDescription || "—"}</Field>
            <Field label="تاریخ ثبت">{formatTehranJalaliDateTime(product.createdAt)}</Field>
            <Field label="آخرین ویرایش">{formatTehranJalaliDateTime(product.updatedAt)}</Field>
          </dl>
        </section>

        <section className="flex flex-col gap-3 rounded-lg border border-border p-6">
          <h2 className="text-sm font-medium">تصاویر</h2>
          {product.images.length === 0 ? (
            <p className="text-sm text-muted-foreground">برای این محصول تصویری بارگذاری نشده است.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {product.images.map((img) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={img.id}
                  src={img.url}
                  alt={img.alt ?? product.name}
                  loading="lazy"
                  className="aspect-[3/4] w-full rounded-sm border border-border object-cover"
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="flex flex-col gap-4 rounded-lg border border-border p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-medium">موجودی به تفکیک رنگ و سایز</h2>
          <p className="text-sm text-muted-foreground">
            مجموع: <b className="text-foreground">{toPersianDigits(totalStock)}</b> عدد
          </p>
        </div>

        {groups.size === 0 ? (
          <p className="text-sm text-muted-foreground">
            این محصول رنگ یا سایزی ندارد؛ موجودی جداگانه‌ای برایش ثبت نمی‌شود.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[...groups.values()].map((g) => {
              const sum = g.rows.reduce((s, r) => s + r.stock, 0);
              return (
                <div key={g.name} className="overflow-hidden rounded-md border border-border">
                  <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/50 px-4 py-3">
                    <div className="flex items-center gap-2">
                      {g.hex && (
                        <span
                          className="size-4 rounded-full border border-border"
                          style={{ backgroundColor: g.hex }}
                          aria-hidden="true"
                        />
                      )}
                      <b className="text-sm">{g.name}</b>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {toPersianDigits(sum)} عدد
                    </span>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="text-center">سایز</TableHead>
                        <TableHead className="text-center">موجودی</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {g.rows.map((r) => (
                        <TableRow key={r.size}>
                          <TableCell className="text-center">{r.size}</TableCell>
                          <TableCell
                            className={
                              "text-center " + (r.stock <= 0 ? "font-semibold text-sale" : "")
                            }
                          >
                            {r.stock <= 0 ? "ناموجود" : toPersianDigits(r.stock)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
