import { AlertTriangle, Coins, PackageOpen, Percent, TrendingUp, type LucideIcon } from "lucide-react";
import { formatToman, toPersianDigits } from "@/lib/format";
import { formatTehranJalali, tehranDayStart } from "@/lib/iran-time";
import { ORDER_TYPE_OPTIONS, type OrdersParams } from "@/lib/admin-orders-params";
import type { ProfitReport } from "@/lib/queries/admin-orders";
import type { ProfitSummary } from "@/lib/profit";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

function periodText(from: string | null, to: string | null): string {
  const day = (iso: string) => formatTehranJalali(tehranDayStart(iso));
  if (!from && !to) return "همه‌ی زمان‌ها";
  if (from && to) return from === to ? day(from) : `از ${day(from)} تا ${day(to)}`;
  return from ? `از ${day(from)}` : `تا ${day(to!)}`;
}

/** What currently narrows the list, in words — so the numbers are never read out of context. */
function filterSummary(p: OrdersParams): string[] {
  const parts = [periodText(p.from, p.to)];
  if (p.type !== "all") {
    parts.push(`فقط سفارش‌های ${ORDER_TYPE_OPTIONS.find((o) => o.value === p.type)?.label}`);
  }
  if (p.search) parts.push(`جستجو: «${p.search}»`);
  return parts;
}

function Tile({
  label,
  icon: Icon,
  value,
  hint,
  tone,
  highlight,
}: {
  label: string;
  icon: LucideIcon;
  value: string;
  hint?: string;
  tone?: "good" | "bad";
  highlight?: boolean;
}) {
  return (
    <div className={cn("rounded-lg border p-4", highlight ? "border-foreground/30 bg-secondary" : "border-border")}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Icon className="size-4 text-muted-foreground" strokeWidth={1.6} />
      </div>
      <p
        className={cn(
          "mt-3 text-xl font-bold sm:text-2xl",
          tone === "good" && "text-success",
          tone === "bad" && "text-sale",
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

function percent(value: number | null): string {
  if (value === null) return "—";
  return `${toPersianDigits(value.toString().replace(".", "٫"))}٪`;
}

function Row({ label, s, strong }: { label: string; s: ProfitSummary; strong?: boolean }) {
  return (
    <TableRow className={cn(strong && "bg-secondary/60 font-semibold hover:bg-secondary/60")}>
      <TableCell className="text-center">{label}</TableCell>
      <TableCell className="text-center">{toPersianDigits(s.orders)}</TableCell>
      <TableCell className="text-center">{formatToman(s.revenue)}</TableCell>
      <TableCell className="text-center text-muted-foreground">{formatToman(s.cost)}</TableCell>
      <TableCell className={cn("text-center", s.profit < 0 ? "text-sale" : s.profit > 0 ? "text-success" : "")}>
        {formatToman(s.profit)}
      </TableCell>
      <TableCell className="text-center">{percent(s.marginPercent)}</TableCell>
    </TableRow>
  );
}

/**
 * «سود فروش» — profit on the orders the list below is showing. Unlike the
 * sales report above it, it follows every filter (date range, order type and
 * search): narrow the list and these numbers narrow with it.
 */
export function OrdersProfitReport({ report, params }: { report: ProfitReport; params: OrdersParams }) {
  const { total } = report;
  const missing = total.unitsWithoutCost;

  return (
    <section aria-labelledby="profit-report-title" className="flex flex-col gap-4 rounded-lg border border-border p-4">
      <div className="flex flex-col gap-1">
        <h2 id="profit-report-title" className="text-base font-bold">
          سود فروش
        </h2>
        <p className="text-sm text-muted-foreground">{filterSummary(params).join(" · ")}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Tile
          label="مبلغ فروش"
          icon={Coins}
          value={formatToman(total.revenue)}
          hint={`${toPersianDigits(total.orders)} سفارش · ${toPersianDigits(total.units)} عدد کالا`}
        />
        <Tile label="قیمت خرید کالاهای فروخته‌شده" icon={PackageOpen} value={formatToman(total.cost)} />
        <Tile
          label="سود مانده از فروش"
          icon={TrendingUp}
          value={formatToman(total.profit)}
          tone={total.profit < 0 ? "bad" : total.profit > 0 ? "good" : undefined}
          highlight
        />
        <Tile
          label="درصد سود از فروش"
          icon={Percent}
          value={percent(total.marginPercent)}
          tone={total.marginPercent !== null && total.marginPercent < 0 ? "bad" : undefined}
        />
      </div>

      {missing > 0 && (
        <p className="flex items-start gap-2 rounded-md bg-sale-bg px-3 py-2.5 text-sm leading-7 text-sale">
          <AlertTriangle className="mt-1 size-4 shrink-0" strokeWidth={1.8} />
          <span>
            برای {toPersianDigits(missing)} عدد از کالاهای فروخته‌شده ({toPersianDigits(total.ordersWithoutCost)} سفارش)
            قیمت خرید ثبت نشده بود؛ این موارد بدون هزینه حساب شده‌اند و سود واقعی کمتر از عدد بالاست. قیمت خرید
            محصول را در ویرایش محصول وارد کنید (فروش‌های بعدی خودکار حساب می‌شوند).
          </span>
        </p>
      )}

      <div className="overflow-hidden rounded-md border border-border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-center">نوع سفارش</TableHead>
              <TableHead className="text-center">تعداد سفارش</TableHead>
              <TableHead className="text-center">مبلغ فروش</TableHead>
              <TableHead className="text-center">قیمت خرید</TableHead>
              <TableHead className="text-center">سود</TableHead>
              <TableHead className="text-center">درصد سود</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <Row label="آنلاین" s={report.online} />
            <Row label="حضوری" s={report.inPerson} />
            <Row label="مجموع" s={report.total} strong />
          </TableBody>
        </Table>
      </div>

      <p className="text-xs leading-6 text-muted-foreground">
        سود = مبلغی که مشتری واقعاً پرداخته − قیمت خرید کالاها. در فروش حضوری، قیمتی که فروشنده روی فاکتور زده (با
        تخفیف) ملاک است و در فروش آنلاین، قیمت پس از کسر کد تخفیف. قیمت خرید هر کالا در لحظه‌ی فروش روی همان سفارش
        ذخیره می‌شود، پس تغییر بعدی قیمت خرید روی سودِ سفارش‌های گذشته اثری ندارد. فقط سفارش‌های پرداخت‌شده حساب
        می‌شوند و هزینه‌ی ارسال (پس‌کرایه) جزو فروش و سود نیست. این بخش از همه‌ی فیلترهای بالا (بازه‌ی تاریخ، نوع
        سفارش و جستجو) پیروی می‌کند.
      </p>
    </section>
  );
}
