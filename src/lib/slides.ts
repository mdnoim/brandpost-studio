import { lookOf } from "./looks";
import { FORMATS, type Brand, type PlanPost, type Script, type Slide, type SlideLayout, type Surface, type Workspace } from "./types";
import { contentOf } from "./store";

export const LAYOUT_LABEL: Record<SlideLayout, string> = {
  cover: "Cover", point: "Point", statement: "Big line", list: "List", contrast: "Before and after", end: "Ending",
  quote: "Bold quote", tips: "Numbered tips", story: "Story", framework: "Framework",
};
/** How the body text is used, shown next to the field. */
export const BODY_HINT: Record<SlideLayout, string> = {
  cover: "A short line under the title. Can stay empty.",
  point: "One or two short sentences.",
  statement: "A smaller line under it. Can stay empty.",
  list: "One item per line, up to five.",
  contrast: "Two lines: before, then after.",
  end: "A question or next step.",
  quote: "Not used in this layout.",
  tips: "One tip per line, up to four.",
  story: "Two or three short lines. The title lands last.",
  framework: "One step per line, up to five.",
};

/** The background a slide gets when the user hasn't picked one. The look sets the tone, and slides with more to read stay light. */
export function surfaceOf(slides: Slide[], i: number, brand: Pick<Brand, "look">): Surface {
  const s = slides[i];
  const { on } = lookOf(brand);
  if (s.on) return s.on;
  if (["cover", "quote", "story"].includes(s.layout)) return on;
  if (s.layout === "end") return on === "background" ? "main" : on;
  if (s.layout === "statement") return on === "accent" ? "main" : "accent";
  return "background";
}

export const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

/** "7. Contact" keeps its own number. Otherwise points are counted in order. */
export function pointNumber(slides: Slide[], i: number): { number: string; title: string } {
  const s = slides[i];
  const own = s.title.match(/^(\d{1,2})[.)]\s+([\s\S]*)$/);
  if (own) return { number: own[1], title: own[2] };
  return { number: String(slides.slice(0, i + 1).filter((x) => x.layout === "point").length), title: s.title };
}

/** The styles posts take turns with, or null when every post shares one look. */
export const stylesOf = (b: Pick<Brand, "look" | "reference">) => (b.look?.id === "reference" && b.reference?.set?.length ? b.reference.set : null);

/** Which style of the set a post uses. Only posts with a design are counted, so none is skipped. */
export function styleAt(ws: Pick<Workspace, "brand" | "plan">, p: PlanPost): number {
  const n = stylesOf(ws.brand)?.length ?? 1;
  if (p.style != null && p.style < n) return p.style;
  return Math.max(0, (ws.plan?.posts ?? []).filter((x) => x.format !== "text").findIndex((x) => x.id === p.id)) % n;
}

/** The brand as one post uses it: its own photo, and its turn from the set of styles. */
export function brandFor(ws: Pick<Workspace, "brand" | "plan">, p: PlanPost): Brand {
  const brand = p.photo ? { ...ws.brand, photo: p.photo } : ws.brand;
  const s = stylesOf(brand)?.[styleAt(ws, p)];
  if (!s) return p.art ? { ...brand, art: p.art } : brand;
  // A heading color belongs to the colors it was read with.
  return { ...brand, art: p.art ?? null, look: brand.reference?.keepColors ? { ...s.look, ink: null } : s.look, colors: brand.reference?.keepColors ? brand.colors : s.colors, font: s.font ?? brand.font };
}

const blank = (layout: SlideLayout, title: string, body = ""): Slide => ({ layout, title, body });

export function slidesOf(p: PlanPost): Slide[] {
  return contentOf(p).slides ?? [
    blank("cover", p.hook || "Your hook goes here"),
    ...["First", "Second", "Third", "Fourth"].map((n) => blank("point", `${n} point`, "Say it in one or two short lines.")),
    blank("end", "The one thing to remember", "A question for the reader?"),
  ];
}
export function designOf(p: PlanPost): Slide {
  return contentOf(p).design ?? blank("quote", p.hook || "Your hook goes here");
}
export function scriptOf(p: PlanPost): Script {
  return contentOf(p).script ?? { points: [1, 2, 3].map(() => ({ title: "", say: "" })), cta: contentOf(p).cta };
}

export const hasEditor = (p: PlanPost) => p.format !== FORMATS[0];
export const slug = (b: Brand, p: PlanPost) => `${b.name || "post"}-${p.date}-${p.format}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-");
