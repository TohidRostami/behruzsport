import { cn } from "@/lib/utils";

export type GarmentKind = "tshirt" | "hoodie" | "leggings" | "shorts" | "jacket" | "top";

/**
 * Maps a category (by its slug or title) to a silhouette; anything unknown
 * falls back to a t-shirt. Admin-made slugs are free text, so this matches
 * on keywords rather than exact values.
 */
export function garmentKind(categorySlug: string | null | undefined): GarmentKind {
  const s = (categorySlug ?? "").toLowerCase();
  if (/(legg|tight|pant|jogger|لگ|شلوار)/.test(s)) return "leggings";
  if (/(short|شورت)/.test(s)) return "shorts";
  if (/(hood|sweat|pullover|هودی|سویشرت)/.test(s)) return "hoodie";
  if (/(jacket|coat|shell|windbreak|کاپشن|ژاکت)/.test(s)) return "jacket";
  if (/(bra|top|crop|singlet|تاپ|نیمتنه)/.test(s)) return "top";
  return "tshirt";
}

const PATHS: Record<GarmentKind, string[]> = {
  tshirt: ["M30 20 L42 16 Q50 24 58 16 L70 20 L88 36 L78 46 L70 40 L70 100 L30 100 L30 40 L22 46 L12 36 Z"],
  hoodie: [
    "M34 16 L44 12 Q50 24 56 12 L66 16 L88 40 L80 102 L70 100 L70 112 L30 112 L30 100 L20 102 L12 40 Z",
    "M44 12 Q50 34 56 12",
    "M38 78 L62 78",
  ],
  jacket: [
    "M32 14 L46 10 L50 18 L54 10 L68 14 L88 40 L82 100 L72 98 L72 112 L28 112 L28 98 L18 100 L12 40 Z",
    "M50 18 L50 112",
    "M36 76 L36 90 M64 76 L64 90",
  ],
  leggings: ["M30 10 L70 10 L72 40 L66 112 L54 112 L50 44 L46 112 L34 112 L28 40 Z", "M30 20 L70 20"],
  shorts: ["M28 18 L72 18 L80 70 L56 70 L50 44 L44 70 L20 70 Z", "M28 28 L72 28"],
  top: ["M34 22 L42 14 Q50 30 58 14 L66 22 L70 56 L64 84 L36 84 L30 56 Z", "M34 56 L66 56"],
};

/** A quiet line-drawing of a garment, used wherever a product has no photo yet. */
export function GarmentGlyph({ kind, className }: { kind: GarmentKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinejoin="round"
      strokeLinecap="round"
      className={cn("h-1/2 w-1/2", className)}
      aria-hidden="true"
    >
      {PATHS[kind].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
