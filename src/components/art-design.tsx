import { createElement, type CSSProperties, type ReactNode } from "react";
import { lastLine, parseArt, slotText, type ArtNode } from "@/lib/art";
import { fontOf } from "@/lib/fonts";
import type { Art, Brand, Slide } from "@/lib/types";
import { curly } from "@/lib/typography";

let pen: CanvasRenderingContext2D | null | undefined;
/** Width of a word in units of its own size. */
function measure(text: string, font: string) {
  pen ??= typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (!pen) return text.length * 0.55;
  pen.font = font;
  return pen.measureText(text).width / 100;
}
const cqw = (v?: string) => (v?.endsWith("cqw") ? parseFloat(v) : NaN);

/** Spacing is given in units of the type, so it shrinks along. The size is the largest, up to the drawn one, at which the words fit their box. */
function sizeFor(text: string, style: Record<string, string>, family: string) {
  const max = cqw(style.fontSize) || 4;
  const pad = (a: string, b: string) => [a, b].reduce((n, k) => n + (cqw(style[k]) || (style.padding?.split(" ").length === 1 ? cqw(style.padding) : 0) || 0), 0);
  const width = (cqw(style.width) || 80) - pad("paddingLeft", "paddingRight"), height = (cqw(style.height) || 200) - pad("paddingTop", "paddingBottom");
  const leading = /cqw$/.test(style.lineHeight ?? "") ? cqw(style.lineHeight) / max : Number(style.lineHeight) || 1.2;
  const gap = /em$/.test(style.letterSpacing ?? "") ? parseFloat(style.letterSpacing) : (cqw(style.letterSpacing) || 0) / max;
  const font = `${style.fontStyle === "italic" ? "italic " : ""}${style.fontWeight ?? 400} 100px ${family}`;
  const rows = text.split("\n").map((p) => p.split(/\s+/).map((w) => measure(w, font) + w.length * gap));
  const space = measure(" ", font) + gap;
  for (let size = max; size > max * 0.25 && size > 1.8; size *= 0.965) {
    // Slightly less than the full width, since a marked word may run wider.
    const room = (width * 0.975) / size;
    let count = 0, fits = true;
    for (const words of rows) {
      let line = 0;
      count++;
      for (const w of words) {
        if (w > room) fits = false;
        if (line && line + space + w > room) { count++; line = w; } else line += (line ? space : 0) + w;
      }
    }
    if (fits && count * leading * size <= height * 1.02) return { size, leading, gap };
  }
  return { size: Math.max(max * 0.25, 1.8), leading, gap };
}

/** Draws a design Claude made, with the post's current words. */
export function ArtDesign({ art, brand, slides, index }: { art: Art; brand: Brand; slides: Slide[]; index: number }) {
  const html = index === 0 ? art.cover : index === slides.length - 1 ? (art.end ?? art.cover) : (art.inside ?? art.cover);
  const words = slotText(slides, index, brand);
  const last = lastLine(html);
  if (last) words[`line${last}`] = [1, 2, 3, 4, 5].slice(last - 1).map((n) => words[`line${n}`]).filter(Boolean).join("\n");
  const picture = brand.photo ?? brand.headshot;
  const family = (f?: string) => (f === "accent" && art.fonts.accent ? fontOf(art.fonts.accent).heading : f === "heading" || f === "accent" ? fontOf(art.fonts.heading).heading : fontOf(art.fonts.body).heading);

  const draw = (n: ArtNode | string, key: number, inherited: string): ReactNode => {
    if (typeof n === "string") return n;
    if (n.needs && !words[n.needs]) return null;
    const own = n.style.fontFamily?.replace(/["']/g, "").split(",")[0].trim();
    const face = own ? family(own) : inherited;
    const style: CSSProperties = { ...n.style, ...(own && { fontFamily: face }) };
    if (n.photo) return picture ? createElement("img", { key, src: picture, alt: "", style: { objectFit: "cover", ...style } }) : <div key={key} style={{ ...style, background: "rgba(128,128,128,.25)" }} />;
    if (n.slot) {
      const text = curly(words[n.slot] ?? "");
      if (!text) return null;
      const upper = n.style.textTransform === "uppercase";
      const mark = n.mark && curly(n.mark.words);
      const at = mark ? text.toLowerCase().indexOf(mark.toLowerCase()) : -1;
      const { fontFamily, ...rest } = n.mark?.style ?? {};
      const { size, leading, gap } = sizeFor(upper ? text.toUpperCase() : text, n.style, face);
      return (
        <div key={key} style={{ ...style, fontSize: `${size}cqw`, lineHeight: leading, letterSpacing: `${gap}em`, whiteSpace: "pre-line" }}>
          <div style={{ width: "100%" }}>
            {mark && at >= 0 ? <>{text.slice(0, at)}<span style={{ ...rest, ...(fontFamily && { fontFamily: family(fontFamily.replace(/["']/g, "").trim()) }) }}>{text.slice(at, at + mark.length)}</span>{text.slice(at + mark.length)}</> : text}
          </div>
        </div>
      );
    }
    const kids = n.children.map((c, i) => draw(c, i, face));
    return createElement(n.tag, { key, ...n.attrs, style }, ...(kids.length ? kids : []));
  };
  return (
    <div className="@container relative aspect-4/5 overflow-hidden" style={{ fontFamily: family("body"), color: "#111111" }}>
      {parseArt(html).map((n, i) => draw(n, i, family("body")))}
    </div>
  );
}
