import { FORMATS, type Brand, type PlanPost, type Script, type Slide, type SlideLayout, type Surface } from "./types";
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

const DEFAULT_ON: Record<SlideLayout, Surface> = {
  cover: "main", point: "background", statement: "accent", list: "background", contrast: "background", end: "main",
  quote: "main", tips: "background", story: "main", framework: "background",
};
/** Points take turns between light and main, so a run of them has some rhythm. */
export function surfaceOf(slides: Slide[], i: number): Surface {
  const s = slides[i];
  if (s.on) return s.on;
  if (s.layout === "point" && slides.slice(0, i).filter((x) => x.layout === "point").length % 2) return "main";
  return DEFAULT_ON[s.layout];
}

export const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

/** "7. Contact" keeps its own number. Otherwise points are counted in order. */
export function pointNumber(slides: Slide[], i: number): { number: string; title: string } {
  const s = slides[i];
  const own = s.title.match(/^(\d{1,2})[.)]\s+([\s\S]*)$/);
  if (own) return { number: own[1], title: own[2] };
  return { number: String(slides.slice(0, i + 1).filter((x) => x.layout === "point").length), title: s.title };
}

const blank = (layout: SlideLayout, title: string, body = ""): Slide => ({ layout, title, body });

export function slidesOf(p: PlanPost): Slide[] {
  return contentOf(p).slides ?? [
    blank("cover", p.hook || "Your hook goes here"),
    ...["First", "Second", "Third", "Fourth"].map((n) => blank("point", `${n} point`, "Say it in one or two short lines.")),
    blank("end", "The one thing to remember", "A question for the reader?"),
  ];
}
const TURNS: Surface[] = ["main", "accent", "background"];
export function designOf(p: PlanPost, index = 0): Slide {
  return contentOf(p).design ?? { ...blank("quote", p.hook || "Your hook goes here"), on: TURNS[index % 3] };
}
export function scriptOf(p: PlanPost): Script {
  return contentOf(p).script ?? { points: [1, 2, 3].map(() => ({ title: "", say: "" })), cta: contentOf(p).cta };
}

export const hasEditor = (p: PlanPost) => p.format !== FORMATS[0];
export const slug = (b: Brand, p: PlanPost) => `${b.name || "post"}-${p.date}-${p.format}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-");
