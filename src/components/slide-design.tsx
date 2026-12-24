import { contrast, textOn } from "@/lib/color";
import { fontOf, widthOf } from "@/lib/fonts";
import { lookOf } from "@/lib/looks";
import { lines, pointNumber, surfaceOf } from "@/lib/slides";
import type { Brand, Slide, Surface } from "@/lib/types";
import { curly } from "@/lib/typography";
import { Portrait } from "./ui";

/**
 * Largest type size (in cqw, 1% of the card's width) at which the text fits the box.
 * An estimate from letter counts, so it gives the same answer on screen and in exports.
 */
export function fit(text: string, max: number, width = 82, height = 60, leading = 1.06) {
  const paragraphs = lines(text);
  const longest = Math.max(1, ...text.split(/\s+/).map((w) => w.length));
  for (let size = max; size > 3; size -= 0.3) {
    if (longest * size * 0.56 > width) continue;
    const perLine = width / (size * 0.53);
    const rows = paragraphs.reduce((n, p) => n + Math.ceil((p.length * 1.1) / perLine), 0);
    if (rows * size * leading <= height) return size;
  }
  return 3;
}

/** The accent where it can be told apart from the background, otherwise the text color. */
const markOn = (b: Brand, on: Surface) => {
  const first = on === "accent" ? b.colors.main : b.colors.accent;
  const second = b.colors.main;
  return [first, second].find((c) => contrast(c, b.colors[on]) >= 1.9) ?? textOn(b.colors[on]);
};
const JUSTIFY = { top: "justify-start", middle: "justify-center", bottom: "justify-end" };

/**
 * One 4:5 design: a carousel slide or a single image. Kept plain on purpose: one idea, one size of
 * heading, and at most one detail, set by the brand's look.
 */
export function SlideDesign({ brand, slides, index = 0 }: { brand: Brand; slides: Slide[]; index?: number }) {
  const s = slides[index];
  const look = lookOf(brand);
  const on = surfaceOf(slides, index, brand);
  const bg = brand.colors[on];
  const mark = markOn(brand, on);
  const items = lines(s.body);
  const single = slides.length === 1;
  const centered = look.align === "center";
  const framed = look.mark === "frame";
  const pad = framed ? 12 : 9;
  const room = 100 - pad * 2;
  const wide = widthOf(brand.font) * (look.caps ? 1.24 : 1);

  const big = (text: string, max: number, height: number, struck = false) => (
    <p
      className={`leading-[1.06] tracking-[-0.02em] wrap-break-word ${struck ? "line-through decoration-[0.5cqw]" : ""}`}
      style={{ fontFamily: fontOf(brand.font).heading, fontWeight: struck ? 400 : look.weight, fontSize: `${fit(text, max, room / wide, height)}cqw` }}
    >
      {look.caps ? curly(text).toUpperCase() : curly(text)}
    </p>
  );
  const small = (text: string, max = 5.2, height = 20) => <p className="mt-[4cqw] leading-[1.35]" style={{ fontSize: `${fit(text, max, room, height, 1.35)}cqw` }}>{curly(text)}</p>;
  const detail = look.mark === "line" ? <div className="mb-[5cqw] h-[1cqw] w-[13cqw]" style={{ background: mark }} /> : look.mark === "dot" ? <div className="mb-[5cqw] size-[12cqw] rounded-full" style={{ background: mark }} /> : null;

  const foot = (color: string) => (
    <div className="flex items-center justify-between gap-[4cqw] text-[3.5cqw] font-semibold">
      <div className="flex min-w-0 items-center gap-[2.4cqw]"><Portrait brand={brand} on={color} className="size-[7.5cqw]" /><span className="truncate">{brand.name || "Your name"}</span></div>
      {!single && (s.layout === "cover" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-[6cqw] shrink-0"><path d="M4 12h15.500M13 5.500l6.500 6.500-6.500 6.500" /></svg>
      ) : <span className="shrink-0 tabular-nums">{index + 1} / {slides.length}</span>)}
    </div>
  );
  /** The frame every layout shares: words, then the name. */
  const card = (children: React.ReactNode, place = look.place) => (
    <div className="@container relative aspect-4/5 overflow-hidden" style={{ background: bg, color: textOn(bg), fontFamily: fontOf(brand.font).body }}>
      {framed && <div className="absolute inset-[5cqw] border-[0.4cqw]" style={{ borderColor: mark }} />}
      <div className="relative flex h-full flex-col">
        <div className={`flex min-h-0 flex-1 flex-col ${JUSTIFY[place]} ${centered ? "items-center text-center" : ""}`} style={{ padding: `${pad}cqw ${pad}cqw 6cqw` }}>{children}</div>
        {look.mark === "band" ? <div className="px-[9cqw] py-[4.5cqw]" style={{ background: mark, color: textOn(mark) }}>{foot(mark)}</div> : <div style={{ padding: `0 ${pad}cqw ${pad - 1}cqw` }}>{foot(bg)}</div>}
      </div>
    </div>
  );

  switch (s.layout) {
    case "point": {
      const p = pointNumber(slides, index);
      return card(
        <>
          <p className="mb-[3cqw] text-[13cqw] leading-none" style={{ fontFamily: fontOf(brand.font).heading, fontWeight: look.weight, color: mark }}>{p.number}</p>
          {big(p.title, 11.5, 36)}
          {s.body && small(s.body, 5.4, 26)}
        </>,
      );
    }
    case "list":
    case "tips":
    case "framework": {
      const rows = items.slice(0, s.layout === "tips" ? 4 : 5);
      const numbered = s.layout !== "list";
      const size = Math.min(...rows.map((r) => fit(r, 6, numbered ? room - 12 : room, 14, 1.2)), 6);
      return card(
        <>
          {big(s.title, 10.5, 27)}
          <ol className="mt-[6cqw] w-full text-left">
            {rows.map((r, i) => (
              <li key={i} className="flex items-baseline gap-[4cqw] border-t-[0.3cqw] py-[2.6cqw] leading-[1.2]" style={{ borderColor: mark, fontSize: `${size}cqw` }}>
                {numbered && <span className="w-[6cqw] shrink-0 font-bold tabular-nums">{i + 1}</span>}
                <span className="min-w-0 wrap-break-word">{curly(r)}</span>
              </li>
            ))}
          </ol>
        </>,
        look.place === "bottom" ? "bottom" : "top",
      );
    }
    case "contrast": {
      const [before = "", ...after] = items;
      return card(
        <>
          <p className="mb-[5cqw] text-[4.4cqw] font-semibold leading-[1.2]">{curly(s.title)}</p>
          {big(before, 9, 28, true)}
          <div className="mt-[5cqw]">{big(after.join(" "), 14.5, 46)}</div>
        </>,
      );
    }
    case "story":
      return card(
        <>
          <div className="mb-[6cqw] space-y-[2.6cqw] leading-[1.3]" style={{ fontSize: `${fit(items.slice(0, 4).join("\n"), 6, room, 40, 1.45)}cqw` }}>{items.slice(0, 4).map((l, i) => <p key={i}>{curly(l)}</p>)}</div>
          {big(s.title, 11, 36)}
        </>,
      );
    default:
      return card(
        <>
          {detail}
          {big(s.title, look.caps ? 15.5 : 13.5, s.body && s.layout !== "quote" ? 58 : 76)}
          {s.body && s.layout !== "quote" && small(s.body)}
        </>,
      );
  }
}
