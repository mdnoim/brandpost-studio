import { contrast, textOn } from "@/lib/color";
import { FONTS } from "@/lib/options";
import { lines, pointNumber, surfaceOf } from "@/lib/slides";
import type { Brand, Slide, Surface } from "@/lib/types";
import { curly } from "@/lib/typography";
import { FrameworkDesign, StoryDesign } from "./post-designs";
import { QuoteCard } from "./quote-card";
import { Portrait } from "./ui";

/**
 * Largest type size (in cqw, 1% of the card's width) at which the text fits the box.
 * An estimate from letter counts, so it gives the same answer on screen and in exports.
 */
export function fit(text: string, max: number, width = 84, height = 60, leading = 1.06) {
  const paragraphs = lines(text);
  const longest = Math.max(1, ...text.split(/\s+/).map((w) => w.length));
  for (let size = max; size > 4; size -= 0.3) {
    if (longest * size * 0.56 > width) continue;
    const perLine = width / (size * 0.53);
    const rows = paragraphs.reduce((n, p) => n + Math.ceil((p.length * 1.1) / perLine), 0);
    if (rows * size * leading <= height) return size;
  }
  return 4;
}

/** The accent where it can be told apart from the background, otherwise the text color. */
const mark = (b: Brand, on: Surface) => {
  const first = on === "background" ? b.colors.main : b.colors.accent;
  return contrast(first, b.colors[on]) >= 1.9 ? first : textOn(b.colors[on]);
};

/** One 4:5 design: a carousel slide or a single image, drawn in the user's own brand. */
export function SlideDesign({ brand, slides, index = 0 }: { brand: Brand; slides: Slide[]; index?: number }) {
  const s = slides[index];
  const on = surfaceOf(slides, index);
  const bg = brand.colors[on];
  const fg = textOn(bg);
  const heading = { fontFamily: FONTS[brand.font].heading };
  const items = lines(s.body);
  const title = curly(s.title);
  const single = slides.length === 1;

  if (s.layout === "quote") return <QuoteCard brand={brand} text={s.title} on={on} />;
  if (s.layout === "story") return <StoryDesign brand={brand} on={on} lines={items.slice(0, 4)} last={s.title} />;
  if (s.layout === "framework") return <FrameworkDesign brand={brand} title={s.title} steps={items.slice(0, 5)} done={1} />;

  const foot = (
    <div className="flex items-center justify-between gap-[4cqw] px-[8cqw] pb-[7cqw] text-[3.7cqw] font-semibold">
      <div className="flex min-w-0 items-center gap-[2.4cqw]"><Portrait brand={brand} on={bg} className="size-[8.5cqw]" /><span className="truncate">{brand.name}</span></div>
      {!single && <span className="shrink-0 tabular-nums">{index + 1} / {slides.length}</span>}
    </div>
  );
  const card = (children: React.ReactNode) => (
    <div className="@container relative aspect-4/5 overflow-hidden" style={{ background: bg, color: fg, fontFamily: FONTS[brand.font].body }}>
      <div className="relative flex h-full flex-col">{children}</div>
    </div>
  );
  const big = (text: string, max: number, height: number, width = 84) => (
    <p className="font-bold leading-[1.04] tracking-[-0.022em] wrap-break-word" style={{ ...heading, fontSize: `${fit(text, max, width, height)}cqw` }}>{text}</p>
  );

  if (s.layout === "cover")
    return card(
      <>
        {/* Cut by the edge, so the eye goes to the next slide. */}
        <div className="absolute -right-[17cqw] bottom-[19cqw] size-[44cqw] rounded-full" style={{ background: brand.colors[on === "accent" ? "main" : "accent"], color: textOn(brand.colors[on === "accent" ? "main" : "accent"]) }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="absolute left-[7cqw] top-[14cqw] size-[16cqw]"><path d="M4 12h15.500M13 5.500l6.500 6.500-6.500 6.500" /></svg>
        </div>
        <div className="flex-1 px-[8cqw] pt-[8cqw]">
          {big(title, 14.5, s.body ? 42 : 51)}
          {s.body && <p className="mt-[4cqw] max-w-[62cqw] text-[5cqw] leading-[1.3]">{curly(s.body)}</p>}
        </div>
        {foot}
      </>,
    );

  if (s.layout === "point") {
    const p = pointNumber(slides, index);
    return card(
      <>
        <p className="-mt-[2cqw] px-[6.5cqw] text-[56cqw] font-bold leading-[0.95] tracking-[-0.06em]" style={{ ...heading, color: mark(brand, on) }}>{p.number}</p>
        <div className="mt-auto px-[8cqw] pb-[7cqw]">
          {big(curly(p.title), 11.5, 26)}
          {s.body && <p className="mt-[3cqw] leading-[1.32]" style={{ fontSize: `${fit(s.body, 5.3, 84, 22, 1.32)}cqw` }}>{curly(s.body)}</p>}
        </div>
        {foot}
      </>,
    );
  }

  if (s.layout === "statement")
    return card(
      <>
        <div className="flex flex-1 flex-col justify-center px-[8cqw] pt-[6cqw]">
          {big(title, 15.5, s.body ? 62 : 78)}
          {s.body && <p className="mt-[5cqw] max-w-[74cqw] leading-[1.32]" style={{ fontSize: `${fit(s.body, 5.8, 74, 18, 1.32)}cqw` }}>{curly(s.body)}</p>}
        </div>
        {foot}
      </>,
    );

  if (s.layout === "list" || s.layout === "tips") {
    const tips = s.layout === "tips";
    const rows = items.slice(0, tips ? 4 : 5);
    const size = Math.min(...rows.map((r) => fit(r, 6.8, tips ? 66 : 84, 15, 1.16)), 6.8);
    return card(
      <>
        <div className="px-[8cqw] pb-[5cqw] pt-[8cqw]">{big(title, 10.8, 25)}</div>
        <ol className="mx-[8cqw] mb-[5cqw] flex flex-1 flex-col">
          {rows.map((r, i) => (
            <li key={i} className="flex flex-1 items-center gap-[4cqw] border-t-[0.5cqw] font-semibold leading-[1.16]" style={{ borderColor: mark(brand, on), fontSize: `${size}cqw` }}>
              {tips && <span className="w-[13cqw] shrink-0 text-[17cqw] font-bold leading-none tracking-[-0.05em]" style={{ ...heading, color: mark(brand, on) }}>{i + 1}</span>}
              <span className="min-w-0 wrap-break-word">{curly(r)}</span>
            </li>
          ))}
        </ol>
        {foot}
      </>,
    );
  }

  if (s.layout === "contrast") {
    const [before = "", ...after] = items;
    const main = brand.colors.main;
    return (
      <div className="@container aspect-4/5 overflow-hidden" style={{ background: brand.colors.background, color: textOn(brand.colors.background), fontFamily: FONTS[brand.font].body }}>
        <div className="flex h-full flex-col">
          <div className="flex h-[42%] flex-col justify-between px-[8cqw] pb-[6cqw] pt-[7cqw]">
            <p className="text-[5cqw] font-bold leading-[1.2]">{title}</p>
            <p className="leading-[1.1] line-through decoration-[0.6cqw]" style={{ ...heading, fontSize: `${fit(before, 9.4, 84, 28, 1.1)}cqw` }}>{curly(before)}</p>
          </div>
          <div className="flex flex-1 flex-col justify-between pt-[8cqw]" style={{ background: main, color: textOn(main) }}>
            <div className="px-[8cqw]">{big(curly(after.join(" ")), 21, 45)}</div>
            <div className="flex items-center justify-between gap-[4cqw] px-[8cqw] pb-[7cqw] text-[3.7cqw] font-semibold">
              <div className="flex min-w-0 items-center gap-[2.4cqw]"><Portrait brand={brand} on={main} className="size-[8.5cqw]" /><span className="truncate">{brand.name}</span></div>
              {!single && <span className="shrink-0 tabular-nums">{index + 1} / {slides.length}</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return card(
    <>
      <div className="flex flex-1 flex-col px-[8cqw] pt-[8cqw]">
        {big(title, 13, s.body ? 47 : 66)}
        {s.body && <p className="mt-[5cqw] max-w-[78cqw] leading-[1.3]" style={{ fontSize: `${fit(s.body, 5.8, 78, 18, 1.3)}cqw` }}>{curly(s.body)}</p>}
      </div>
      <div className="flex items-center gap-[4cqw] px-[8cqw] py-[6cqw]" style={{ background: brand.colors[on === "accent" ? "main" : "accent"], color: textOn(brand.colors[on === "accent" ? "main" : "accent"]) }}>
        <Portrait brand={brand} on={brand.colors[on === "accent" ? "main" : "accent"]} className="size-[17cqw]" />
        <div className="min-w-0 leading-[1.25]"><p className="truncate text-[5.2cqw] font-bold">{brand.name}</p><p style={{ fontSize: `${fit(brand.headline, 3.6, 60, 13.5, 1.25)}cqw` }}>{curly(brand.headline)}</p></div>
      </div>
    </>,
  );
}
