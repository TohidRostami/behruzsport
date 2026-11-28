import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/content";

/** The wordmark: «بهروز اسپرت» over tracked-out BEHROOZ SPORT. Pure text, so it's crisp at any size and needs no image file. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-flex flex-col items-start gap-1 leading-none", className)}
      aria-label={siteConfig.site.name}
    >
      <span className="font-heading text-md whitespace-nowrap font-bold tracking-tight sm:text-xl">{siteConfig.site.name}</span>
      {/* <span dir="ltr" className="text-[9px] font-medium uppercase tracking-[3.5px] text-muted-foreground sm:text-[10px]">
        {siteConfig.site.nameLatin}
      </span> */}
    </span>
  );
}

/** Same wordmark for dark backgrounds (admin sidebar). */
export function WhiteLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-flex flex-col items-start gap-1 leading-none text-sidebar-foreground", className)}
      aria-label={siteConfig.site.name}
    >
      <span className="font-heading text-xl font-bold tracking-tight">{siteConfig.site.name}</span>
      <span dir="ltr" className="text-[9px] tracking-[5px] text-sidebar-foreground/60">
        {siteConfig.site.nameLatin}
      </span>
    </span>
  );
}
