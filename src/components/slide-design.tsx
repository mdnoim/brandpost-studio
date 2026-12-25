import { contrast, textOn } from "@/lib/color";
import { fontOf, widthOf } from "@/lib/fonts";
import { lookOf } from "@/lib/looks";
import { lines, pointNumber, surfaceOf } from "@/lib/slides";
import type { Brand, Look, Slide, Surface } from "@/lib/types";
import { curly } from "@/lib/typography";
import { ArtDesign } from "./art-design";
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

/** The same color, see-through. */
const veil = (hex: string, alpha: number) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")}, ${alpha})`;
const SIZE = { small: 0.76, medium: 1, large: 1.24 };
/** Slides that carry one line. They get the photo and the shape, slides with more to read stay plain. */
const HERO = ["cover", "quote", "statement", "end"];

function Shape({ kind, color, side, edge, small }: { kind: NonNullable<Look["shape"]>; color: string; side: "left" | "right"; edge: "top" | "bottom"; small: boolean }) {
  const at = (away: number) => ({ [side]: `${-away}cqw`, [edge]: `${-away}cqw` });
  const box = (w: number, h: number, more: React.CSSProperties) => <div className="absolute" style={{ width: `${w}cqw`, height: `${h}cqw`, ...more }} />;
  if (small) return kind === "ring" ? box(24, 24, { ...at(12), borderRadius: "12cqw", border: `2.4cqw solid ${color}` }) : box(22, 22, { ...at(kind === "block" ? 15 : 11), background: color, borderRadius: kind === "block" ? 0 : "11cqw" });
  if (kind === "ring") return box(58, 58, { ...at(16), borderRadius: "29cqw", border: `6cqw solid ${color}` });
  if (kind === "circle") return box(58, 58, { ...at(16), borderRadius: "29cqw", background: color });
  if (kind === "block") return box(100, 36, { left: 0, [edge]: 0, background: color });
  return box(40, 44, { [side]: "9cqw", [edge]: 0, background: color, borderRadius: edge === "bottom" ? "20cqw 20cqw 0 0" : "0 0 20cqw 20cqw" });
}

/**
 * One 4:5 design: a carousel slide or a single image. Kept plain on purpose: one idea, one size of
 * heading, and only the details the brand's look asks for.
 */
export function SlideDesign({ brand, slides, index = 0, preview = false }: { brand: Brand; slides: Slide[]; index?: number; /** Shows where a photo goes when there isn’t one yet. Never used for downloads. */ preview?: boolean }) {
  if (brand.art) return <ArtDesign art={brand.art} brand={brand} slides={slides} index={index} />;
  const s = slides[index];
  const look = lookOf(brand);
  const on = surfaceOf(slides, index, brand);
  const bg = brand.colors[on];
  const mark = markOn(brand, on);
  const items = lines(s.body);
  const single = slides.length === 1;
  const hero = HERO.includes(s.layout);
  const centered = look.align === "center";
  const framed = look.mark === "frame";

  // The photo belongs on the first slide and on single images.
  const picture = brand.photo ?? brand.headshot;
  const slot = (picture || preview) && (s.layout === "cover" || single) && hero ? (look.photo ?? "none") : "none";
  const beside = slot === "left" || slot === "right";
  const stacked = slot === "top" || slot === "bottom" || slot === "circle";
  // With no photo to show, a plain shape holds its place, so the design is never just text on a color.
  const wanted = look.photo ?? "none";
  const stand = wanted === "none" || wanted === "full" ? "none" : wanted === "circle" ? "circle" : "block";
  const shape = slot === "none" || slot === "circle" ? (look.shape && look.shape !== "none" ? look.shape : slot === "none" ? stand : "none") : "none";
  // A shape in the bottom corner takes the place of the page number, so the two never overlap.
  const place = stacked || (hero && shape !== "none" && look.place === "middle") ? "top" : look.place;
  const boxed = Boolean(look.card) && hero && !beside && !stacked;

  // Words sit on the card when there is one, otherwise on the background.
  const ground = boxed ? (on === "background" ? "#FFFFFF" : brand.colors.background) : bg;
  const text = textOn(ground);
  const ink = look.ink && contrast(look.ink, ground) >= 3 ? look.ink : text;
  // Colored words must be easy to read. A line or a box behind them only has to be seen.
  const glow = [mark, brand.colors.accent, brand.colors.main].find((c) => (look.highlight === "color" ? contrast(c, ground) >= 2.6 && c !== ink : contrast(c, ground) >= 1.5)) ?? null;

  const pad = framed ? 12 : 9;
  const inset = pad + (boxed ? 7 : 0);
  const room = (beside ? 57 : 100) - (beside ? 13 : inset * 2);
  const wide = widthOf(brand.font) * (look.caps ? 1.24 : 1);
  const scale = SIZE[look.size ?? "medium"];
  // Height left for words, in the same unit as the type.
  const height = stacked ? 38 : shape !== "none" && hero ? 50 : boxed ? 58 : 76;

  /** The last word can stand out, the way designers mark the point of a line. */
  const marked = (line: string) => {
    const how = hero ? (look.highlight ?? "none") : "none";
    const m = /^([\s\S]*\s)(\S+)$/.exec(line.trim());
    if (how === "none" || !m || !glow) return line;
    const style: React.CSSProperties = how === "color" ? { color: glow } : how === "box" ? { background: glow, color: textOn(glow), padding: "0 1.6cqw" } : { textDecoration: "underline", textDecorationColor: glow, textDecorationThickness: "1cqw", textUnderlineOffset: "1.4cqw" };
    if (m[2].length < 13) style.whiteSpace = "nowrap";
    return <>{m[1]}<span style={style}>{m[2]}</span></>;
  };
  const big = (words: string, max: number, h: number, struck = false) => (
    <p
      className={`leading-[1.06] tracking-[-0.02em] wrap-break-word ${struck ? "line-through decoration-[0.5cqw]" : ""}`}
      style={{ fontFamily: fontOf(brand.font).heading, fontWeight: struck ? 400 : look.weight, fontSize: `${fit(words, max * (struck ? 1 : scale), room / wide, h)}cqw`, color: ink }}
    >
      {marked(look.caps ? curly(words).toUpperCase() : curly(words))}
    </p>
  );
  const small = (words: string, max = 5.2, h = 20) => <p className="mt-[4cqw] leading-[1.35]" style={{ fontSize: `${fit(words, max, room, h, 1.35)}cqw` }}>{curly(words)}</p>;
  const detail = look.mark === "line" ? <div className="mb-[5cqw] h-[1cqw] w-[13cqw]" style={{ background: mark }} /> : look.mark === "dot" ? <div className="mb-[5cqw] size-[12cqw] rounded-full" style={{ background: mark }} /> : null;

  const foot = (color: string, short = false) => (
    <div className="flex items-center justify-between gap-[4cqw] text-[3.5cqw] font-semibold" style={{ color: textOn(color) }}>
      <div className="flex min-w-0 items-center gap-[2.4cqw]" style={short ? { maxWidth: "40cqw" } : undefined}><Portrait brand={brand} on={color} className="size-[7.5cqw]" /><span className="truncate">{brand.name || "Your name"}</span></div>
      {!single && !short && (s.layout === "cover" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-[6cqw] shrink-0"><path d="M4 12h15.500M13 5.500l6.500 6.500-6.500 6.500" /></svg>
      ) : <span className="shrink-0 tabular-nums">{index + 1} / {slides.length}</span>)}
    </div>
  );
  const photo = (className: string) =>
    picture ? (
      // eslint-disable-next-line @next/next/no-img-element -- data URLs from the user’s own browser
      <img src={picture} alt="" className={`object-cover ${className}`} />
    ) : (
      <div className={`flex items-end justify-center overflow-hidden ${className}`} style={{ background: "#C9CDD2" }}>
        <svg viewBox="0 0 100 100" className="h-4/5 w-full" fill="#9BA1A9"><circle cx="50" cy="36" r="19" /><path d="M14 100c0-26 16-38 36-38s36 12 36 38z" /></svg>
      </div>
    );

  /** The frame every layout shares: words, then the name. */
  const card = (children: React.ReactNode, at = place) => {
    const words = (
      <div className={`flex min-h-0 flex-1 flex-col ${JUSTIFY[at]} ${centered ? "items-center text-center" : ""}`} style={{ padding: beside ? "9cqw 6cqw 6cqw 7cqw" : stacked ? `6cqw ${pad}cqw 4cqw` : `${pad}cqw ${pad}cqw 6cqw` }}>
        {boxed ? <div className="w-full rounded-[3cqw] p-[7cqw]" style={{ background: ground, color: text }}>{children}</div> : children}
      </div>
    );
    // The name sits on the shape when the shape fills that edge.
    const corner = shape !== "none" && shape !== "block" && hero && at !== "bottom";
    const under = shape === "block" && hero && at !== "bottom" ? mark : bg;
    const base = look.mark === "band" ? <div className="px-[9cqw] py-[4.5cqw]" style={{ background: mark }}>{foot(mark)}</div> : <div style={{ padding: beside ? "0 6cqw 8cqw 7cqw" : `0 ${pad}cqw ${pad - 1}cqw` }}>{foot(under, corner)}</div>;
    return (
      <div className="@container relative aspect-4/5 overflow-hidden" style={{ background: bg, color: textOn(bg), fontFamily: fontOf(brand.font).body }}>
        {slot === "full" && photo("absolute inset-0 size-full")}
        {slot === "full" && <div className="absolute inset-0" style={{ background: at === "top" ? `linear-gradient(to bottom, ${veil(bg, 0.94)} 0%, ${veil(bg, 0.78)} 42%, ${veil(bg, 0.1)} 74%, ${veil(bg, 0.85)} 100%)` : at === "middle" ? veil(bg, 0.72) : `linear-gradient(to top, ${veil(bg, 0.96)} 0%, ${veil(bg, 0.82)} 40%, ${veil(bg, 0)} 82%)` }} />}
        {shape !== "none" && <Shape kind={shape} color={mark} side={corner ? "right" : (look.shapeSide ?? "right")} edge={hero ? (at === "bottom" ? "top" : "bottom") : "top"} small={!hero || slot === "circle"} />}
        {framed && <div className="absolute inset-[5cqw] border-[0.4cqw]" style={{ borderColor: mark }} />}
        <div className="relative flex h-full flex-row">
          {slot === "left" && photo("h-full w-[43%] shrink-0")}
          <div className="flex h-full min-w-0 flex-1 flex-col">
            {slot === "top" && photo("h-[62cqw] w-full shrink-0")}
            {slot === "circle" && <div className={`flex shrink-0 ${centered ? "justify-center" : ""}`} style={{ padding: `9cqw ${pad}cqw 0` }}>{photo("size-[50cqw] shrink-0 rounded-full")}</div>}
            {words}
            {slot === "bottom" ? <>{base}{photo("h-[56cqw] w-full shrink-0")}</> : base}
          </div>
          {slot === "right" && photo("h-full w-[43%] shrink-0")}
        </div>
      </div>
    );
  };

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
    default: {
      const more = Boolean(s.body) && s.layout !== "quote";
      return card(
        <>
          {!stacked && detail}
          {big(s.title, look.caps ? 15.5 : 13.5, height - (more ? 18 : 0))}
          {more && small(s.body, 5.2, 14)}
        </>,
      );
    }
  }
}
