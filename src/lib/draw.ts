import type { AiRequest, DrawResult } from "./api-types";
import { googleFonts, googleId } from "./fonts";
import { visualOf } from "./prompt";
import { brandFor, designOf, slidesOf, styleAt, stylesOf } from "./slides";
import type { Art, FontId, PlanPost, Workspace } from "./types";

type Ws = Pick<Workspace, "brand" | "plan">;

/** The sample a post is drawn after: its turn from the set, or the only one there is. */
export const sampleFor = (ws: Ws, p: PlanPost): string | null => stylesOf(ws.brand)?.[styleAt(ws, p)]?.image ?? ws.brand.reference?.image ?? null;
/** Short, and different for every picture. */
const keyOf = (image: string) => `${image.length}-${image.slice(-24)}`;

export const canDraw = (ws: Ws, p: PlanPost) => (p.format === "image" || p.format === "carousel") && visualOf(ws.brand, p) === "design" && Boolean(p.hook.trim());
/** Posts still without a drawing after their current sample. */
export const toDraw = (ws: Ws) => (ws.plan?.posts ?? []).filter((p) => canDraw(ws, p) && (!p.art || p.art.from !== keyOf(sampleFor(ws, p) ?? "")));

export const slidesFor = (p: PlanPost) => (p.format === "carousel" ? slidesOf(p) : [designOf(p)]);

export function drawRequest(ws: Workspace, p: PlanPost, change: { words: string; now: string } | null): Extract<AiRequest, { task: "draw" }> {
  const { brand } = ws;
  const art = change && p.art;
  return {
    task: "draw",
    image: sampleFor(ws, p)!.split(",")[1],
    now: art ? change.now : null,
    current: art ? JSON.stringify({ cover: art.cover, ...(art.inside && { inside: art.inside }), ...(art.end && { end: art.end }) }).slice(0, 60_000) : "",
    change: change?.words.slice(0, 600) ?? "",
    format: p.format === "carousel" ? "carousel" : "image",
    slides: slidesFor(p).slice(0, 12).map((s) => ({ layout: s.layout, title: s.title.slice(0, 300), body: s.body.slice(0, 600) })),
    hook: p.hook.slice(0, 300),
    pillar: ws.strategy?.pillars.find((x) => x.id === p.pillarId)?.name.slice(0, 100) ?? "",
    name: brand.name.slice(0, 300),
    headline: brand.headline.slice(0, 300),
    photo: Boolean(brandFor(ws, p).photo ?? brand.headshot),
    colors: brand.reference?.keepColors ? Object.values(brand.colors) : [],
  };
}

export async function toArt(r: DrawResult, ws: Ws, p: PlanPost): Promise<Art> {
  const list = await googleFonts().catch(() => []);
  const find = (name: string | null): FontId | null => {
    const font = name && list.find(([n]) => n.toLowerCase() === name.trim().toLowerCase());
    return font ? googleId(font) : null;
  };
  const heading = find(r.fonts.heading) ?? ws.brand.font;
  return { cover: r.cover, inside: r.inside, end: r.end, fonts: { heading, body: find(r.fonts.body) ?? heading, accent: find(r.fonts.accent) }, from: keyOf(sampleFor(ws, p) ?? "") };
}
