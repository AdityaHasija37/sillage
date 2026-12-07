import { accordColor } from "@/lib/domain/accord-colors";
import { cn } from "@/lib/utils";
import { ScentSwatch } from "./scent-swatch";

type Accord = { name: string; strength: number };

const STAGE = {
  sm: { box: "size-14 rounded-xl", bottle: "xs" },
  md: { box: "aspect-square w-full rounded-2xl", bottle: "md" },
  lg: { box: "aspect-[4/5] w-full rounded-3xl", bottle: "xl" },
} as const;

/**
 * A bottle on a softly tinted "product stage", the way a shop shows an item. The tint comes from
 * the fragrance's strongest accord, so a shelf of tiles still reads as a palette of scents.
 */
export function BottleStage({ accords, name, size = "md", className }: { accords: Accord[]; name: string; size?: keyof typeof STAGE; className?: string }) {
  const top = accords.find((a) => a.strength > 0);
  const tint = top ? accordColor(top.name) : "#d8cbb8";
  const s = STAGE[size];
  return (
    <div
      aria-hidden="true"
      className={cn("relative flex items-end justify-center overflow-hidden", size === "sm" ? "pb-1.5" : "pb-[9%]", s.box, className)}
      style={{ background: `linear-gradient(160deg, color-mix(in oklch, ${tint} 10%, var(--card)) 0%, color-mix(in oklch, ${tint} 22%, var(--card)) 100%)` }}
    >
      <ScentSwatch name={name} accords={accords} size={s.bottle} className={size === "md" ? "h-[58%] w-auto" : size === "lg" ? "h-[66%] w-auto" : undefined} />
    </div>
  );
}
