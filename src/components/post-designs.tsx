import { contrast, textOn } from "@/lib/color";
import { FONTS } from "@/lib/options";
import { curly } from "@/lib/typography";
import type { Brand, Surface } from "@/lib/types";
import { Portrait } from "./ui";

/** 4:5 post layouts in the user's own brand. Every size is relative to the card width. */
const paint = (b: Brand, s: Surface) => ({ background: b.colors[s], color: textOn(b.colors[s]) });
const head = (b: Brand) => ({ fontFamily: FONTS[b.font].heading });

function Card({ brand, on, children }: { brand: Brand; on: Surface; children: React.ReactNode }) {
  return (
    <div className="@container aspect-4/5 overflow-hidden" style={{ ...paint(brand, on), fontFamily: FONTS[brand.font].body }}>
      <div className="flex h-full flex-col">{children}</div>
    </div>
  );
}
function Byline({ brand, on, className = "" }: { brand: Brand; on: Surface; className?: string }) {
  return (
    <div className={`flex items-center gap-[2.6cqw] ${className}`}>
      <Portrait brand={brand} on={brand.colors[on]} className="size-[10cqw]" />
      <p className="truncate text-[4.4cqw] font-bold">{brand.name}</p>
    </div>
  );
}

/** Numbered tips: the count is the picture. */
export function TipsDesign({ brand, number, text, on = "background" }: { brand: Brand; number: string; text: string; on?: Surface }) {
  return (
    <Card brand={brand} on={on}>
      <p className="-mt-[5cqw] px-[6cqw] text-[78cqw] font-bold leading-none tracking-[-0.06em]" style={{ ...head(brand), color: on === "background" ? brand.colors.main : undefined }}>{number}</p>
      <p className="mt-auto px-[8cqw] text-[9.6cqw] font-bold leading-[1.06] tracking-[-0.015em]" style={head(brand)}>{curly(text)}</p>
      <Byline brand={brand} on={on} className="px-[8cqw] pb-[7cqw] pt-[6cqw]" />
    </Card>
  );
}

/** Before and after: two halves that argue with each other. */
export function BeforeAfterDesign({ brand, before, after }: { brand: Brand; before: string; after: string }) {
  return (
    <Card brand={brand} on="background">
      <div className="flex h-[40%] flex-col justify-between p-[8cqw]">
        <p className="text-[4.6cqw] font-bold">Before</p>
        <p className="text-[9cqw] leading-[1.08] line-through decoration-[0.7cqw]" style={head(brand)}>{curly(before)}</p>
      </div>
      <div className="flex flex-1 flex-col justify-between p-[8cqw]" style={paint(brand, "main")}>
        <p className="text-[4.6cqw] font-bold">After</p>
        <p className="text-[13cqw] font-bold leading-[1.02] tracking-[-0.02em]" style={head(brand)}>{curly(after)}</p>
        <Byline brand={brand} on="main" />
      </div>
    </Card>
  );
}

/** Story: reads like a page, and the last line lands. */
export function StoryDesign({ brand, lines, last, on = "main" }: { brand: Brand; lines: string[]; last: string; on?: Surface }) {
  const mark: Surface = on === "accent" ? "main" : "accent";
  return (
    <Card brand={brand} on={on}>
      <div className="flex flex-1 flex-col p-[8cqw]">
        <Byline brand={brand} on={on} />
        <div className="mt-auto space-y-[4cqw] text-[7.4cqw] leading-[1.22]">{lines.map((l) => <p key={l}>{curly(l)}</p>)}</div>
      </div>
      <p className="px-[8cqw] py-[7cqw] text-[10.4cqw] font-bold leading-[1.06] tracking-[-0.015em]" style={{ ...paint(brand, mark), ...head(brand) }}>{curly(last)}</p>
    </Card>
  );
}

/** Framework: a stack of steps, with the ones people skip left hollow. */
export function FrameworkDesign({ brand, title, steps, done }: { brand: Brand; title: string; steps: string[]; done: number }) {
  const { main, background } = brand.colors;
  const line = contrast(main, background) < 3 ? textOn(background) : main;
  return (
    <Card brand={brand} on="background">
      <p className="p-[8cqw] pb-[6cqw] text-[10cqw] font-bold leading-[1.05] tracking-[-0.015em]" style={head(brand)}>{curly(title)}</p>
      <ol className="mx-[8cqw] mb-[8cqw] flex flex-1 flex-col gap-[2cqw]">
        {steps.map((s, i) => (
          <li key={s} className="flex flex-1 items-center justify-between border-[0.7cqw] px-[4.5cqw] text-[7cqw] font-bold" style={i < done ? { ...paint(brand, "main"), borderColor: line } : { borderColor: line }}>
            {s}<span className="font-normal">{i + 1}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
