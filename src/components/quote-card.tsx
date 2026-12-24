import { textOn } from "@/lib/color";
import { FONTS } from "@/lib/options";
import { curly } from "@/lib/typography";
import type { Brand } from "@/lib/types";
import { Portrait } from "./ui";

/** A 4:5 post in the user’s own brand. All sizes are relative to the card, so it scales anywhere. */
export function QuoteCard({ brand, text, on = "main", className = "" }: { brand: Brand; text: string; on?: "main" | "background" | "accent"; className?: string }) {
  const { colors } = brand;
  const bg = colors[on];
  const fg = textOn(bg);
  const size = text.length > 62 ? 10.8 : text.length > 44 ? 12.4 : 14.2;
  return (
    <div className={`@container aspect-4/5 overflow-hidden ${className}`} style={{ background: bg, color: fg }}>
      <div className="flex h-full flex-col p-[8cqw]">
        <p
          className="flex-1 text-balance font-bold leading-[1.04] tracking-[-0.015em] wrap-break-word"
          style={{ fontFamily: FONTS[brand.font].heading, fontSize: `${size}cqw` }}
        >
          {curly(text)}
        </p>
        <div className="flex items-center gap-[3cqw]" style={{ fontFamily: FONTS[brand.font].body }}>
          <Portrait brand={brand} on={bg} className="size-[13cqw]" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[4.4cqw] font-bold">{brand.name || "Your name"}</p>
            <p className="line-clamp-2 text-[3.3cqw]">{brand.industry || "Your industry"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
