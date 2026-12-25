import type { Slide } from "./types";
import { lines, pointNumber } from "./slides";

/**
 * A design Claude drew: plain HTML on a 1080 x 1350 canvas. The page never inserts it as HTML. It is read
 * into this small tree, which can only hold the tags and styles listed here, and drawn from that.
 */
export interface ArtNode {
  tag: string;
  style: Record<string, string>;
  attrs: Record<string, string>;
  /** Filled from the post, so editing the words changes the design. */
  slot: string | null;
  /** Hidden when this part of the post is empty. */
  needs: string | null;
  photo: boolean;
  mark: { words: string; style: Record<string, string> } | null;
  children: (ArtNode | string)[];
}

const HTML = new Set(["div", "span", "p", "img"]);
const SVG = new Set(["svg", "g", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "defs", "linearGradient", "radialGradient", "stop"]);
const STYLES = new Set(
  ("position left top right bottom width height margin margin-left margin-top margin-right margin-bottom padding padding-left padding-top padding-right padding-bottom display flex flex-direction flex-wrap flex-shrink flex-grow align-items align-self justify-content gap box-sizing " +
    "background background-color background-image border border-top border-bottom border-left border-right border-color border-width border-style border-radius border-top-left-radius border-top-right-radius border-bottom-left-radius border-bottom-right-radius box-shadow opacity overflow transform transform-origin rotate filter z-index " +
    "color font-size font-weight font-style font-family line-height letter-spacing text-align text-transform white-space text-decoration object-fit object-position").split(" "),
);
const ATTRS = new Set("viewBox preserveAspectRatio d cx cy r rx ry x y x1 y1 x2 y2 fx fy width height points fill stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-opacity fill-opacity fill-rule clip-rule opacity transform offset stop-color stop-opacity gradientUnits gradientTransform id".split(" "));
export const SLOTS = ["title", "body", "line1", "line2", "line3", "line4", "line5", "number", "page", "name", "headline"] as const;

const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
/** Sizes follow the card, so one drawing works as a thumbnail and as a download. */
const scale = (v: string) => v.replace(/(-?\d*\.?\d+)px/g, (_, n) => `${Math.round((Number(n) / 10.8) * 1000) / 1000}cqw`);

function styles(css: string): Record<string, string> {
  const out: Record<string, string> = {};
  let soft = false;
  for (const part of css.split(/;(?![^(]*\))/)) {
    const i = part.indexOf(":");
    const name = part.slice(0, i).trim().toLowerCase(), value = part.slice(i + 1).trim();
    // Nothing may be fetched from elsewhere, and nothing may leave the canvas.
    if (i < 1 || !STYLES.has(name) || value.length > 600 || /url\s*\(|expression|image-set|element\s*\(|var\s*\(|@|\\|<|!important/i.test(value)) continue;
    if (name === "position" && !/^(absolute|relative)$/.test(value)) continue;
    if (name === "filter") { soft = /blur\(/.test(value); continue; }
    out[camel(name)] = scale(value);
  }
  // Downloads can't draw a blur, so a blurred shape becomes a glow that fades out.
  const fill = out.backgroundColor ?? out.background;
  if (soft && fill && !fill.includes("gradient")) { delete out.backgroundColor; out.background = `radial-gradient(closest-side, ${fill}, transparent)`; }
  return out;
}

const read = new Map<string, ArtNode[]>();
let made = 0;
/** Reads a drawing. Kept, because the same drawing is shown in many places. */
export function parseArt(html: string): ArtNode[] {
  const known = read.get(html);
  if (known) return known;
  // Documents made this way never run scripts or load anything.
  const doc = new DOMParser().parseFromString(html, "text/html");
  const own = `a${made++}-`;
  let count = 0;
  const walk = (el: Element, depth: number): ArtNode | null => {
    const tag = el.tagName === el.tagName.toUpperCase() ? el.tagName.toLowerCase() : el.tagName;
    if (!(HTML.has(tag) || SVG.has(tag)) || depth > 14 || count++ > 900) return null;
    const attrs: Record<string, string> = {};
    if (SVG.has(tag))
      for (const a of el.attributes) {
        if (!ATTRS.has(a.name) || a.value.length > 6000) continue;
        const ref = /^url\(#([\w-]+)\)$/.exec(a.value);
        if (/url|javascript|</i.test(a.value) && !ref) continue;
        attrs[camel(a.name)] = ref ? `url(#${own}${ref[1]})` : a.name === "id" ? own + a.value : a.value;
      }
    const pick = (n: string) => { const v = el.getAttribute(n)?.trim() ?? ""; return (SLOTS as readonly string[]).includes(v) ? v : null; };
    const words = el.getAttribute("data-mark");
    const node: ArtNode = {
      tag, attrs, style: styles(el.getAttribute("style") ?? ""),
      slot: pick("data-text"), needs: pick("data-for"), photo: tag === "img" || el.hasAttribute("data-photo"),
      mark: words ? { words, style: styles(el.getAttribute("data-mark-style") ?? "") } : null,
      children: [...el.childNodes].flatMap<ArtNode | string>((n) => (n.nodeType === 3 ? (n.textContent?.trim() ? [n.textContent.replace(/\s+/g, " ")] : []) : n.nodeType === 1 ? [walk(n as Element, depth + 1)].filter((x) => x !== null) : [])),
    };
    return node;
  };
  const out = [...doc.body.children].flatMap((e) => walk(e, 0) ?? []);
  if (read.size > 300) read.clear();
  read.set(html, out);
  return out;
}

/** The words each slot shows on one slide. */
export function slotText(slides: Slide[], i: number, brand: { name: string; headline: string }): Record<string, string> {
  const s = slides[i];
  const items = lines(s.body);
  const p = s.layout === "point" ? pointNumber(slides, i) : { number: String(i), title: s.title };
  return {
    title: p.title, body: items.join("\n"), number: p.number, page: `${i + 1} / ${slides.length}`, name: brand.name, headline: brand.headline,
    ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`line${n}`, items[n - 1] ?? ""])),
  };
}
/** The last line slot a drawing has. Lines added later join it, so nothing is lost. */
export const lastLine = (html: string) => Math.max(0, ...[...html.matchAll(/data-text="line(\d)"/g)].map((m) => Number(m[1])));

/** Attributes in double quotes, so the checks below can rely on it. */
export const tidy = (html: string) => html.replace(/([\w-]+)='([^'"<>]*)'/g, '$1="$2"').trim();

const letters = (s: string) => s.toLowerCase().match(/[\p{L}\p{M}\p{N}%$€£]+/gu) ?? [];
/** Takes out words that aren't in the post, so a drawing can't claim anything the person didn't. */
export function onlyKnown(html: string, known: string): { html: string; removed: string[] } {
  const ok = new Set(letters(known.replace(/[’']/g, "")));
  const removed: string[] = [];
  const out = html.replace(/<(style|script|title|text)\b[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "").replace(/>([^<]+)(?=<)/g, (all, t: string) => {
    const plain = t.replace(/&[a-z#\d]+;/gi, " ").replace(/[’']/g, "");
    if (letters(plain).every((w) => ok.has(w) || /^0?\d$/.test(w))) return all;
    removed.push(t.trim());
    return ">";
  });
  return { html: out, removed };
}
