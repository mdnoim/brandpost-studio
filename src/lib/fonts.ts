import { FONTS } from "./options";
import type { FontId } from "./types";

/**
 * Any font from Google Fonts can be a brand font. The five bundled ones have short ids. The rest are
 * "g:Family Name", with the weights added when a family has no regular weight ("g:Buda:300").
 */
export type GoogleFont = [family: string, category: "s" | "r" | "d" | "h" | "m" | "", weights?: string];
export const googleId = ([family, , weights]: GoogleFont): FontId => `g:${family}${weights ? `:${weights}` : ""}`;
export const googleFonts = () => import("@/data/google-fonts.json").then((m) => m.default as GoogleFont[]);

const isBundled = (id: FontId): id is keyof typeof FONTS => id in FONTS;
const parse = (id: FontId) => /^g:([\w ]{1,60})(?::([\d,]+(?:italic)?))?$/.exec(id);

export function fontOf(id: FontId): { name: string; heading: string; body: string } {
  if (isBundled(id)) return FONTS[id];
  const family = parse(id)?.[1];
  // Headings carry the character. Small text stays in a font that reads well at any size.
  return family ? { name: family, heading: `'${family}', 'Inter Variable'`, body: "'Inter Variable'" } : FONTS.source;
}

const loading = new Map<FontId, Promise<boolean>>();
const widths = new Map<FontId, number>();
let ready: (() => void) | undefined;
export const onFontReady = (f: () => void) => {
  ready = f;
};
/** How wide the letters run next to the bundled fonts. 1 is the same. */
export const widthOf = (id: FontId) => widths.get(id) ?? 1;

/** Fetches a Google font once. Resolves to false when it can't be reached, and designs fall back to Inter. */
export function ensureFont(id: FontId): Promise<boolean> {
  const m = parse(id);
  if (!m || typeof document === "undefined") return Promise.resolve(true);
  let p = loading.get(id);
  if (!p) loading.set(id, (p = load(id, m[1], m[2] ?? "400,600,700")));
  return p;
}

async function load(id: FontId, family: string, weights: string) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css?family=${encodeURIComponent(family)}:${weights}&display=swap`;
  try {
    await new Promise((ok, no) => {
      link.onload = ok;
      link.onerror = no;
      document.head.append(link);
    });
    const faces = await document.fonts.load(`700 40px '${family}'`, "Aa");
    const ctx = document.createElement("canvas").getContext("2d");
    if (faces.length && ctx) {
      const text = "The quick brown fox jumps over the lazy dog";
      ctx.font = `700 100px '${family}'`;
      widths.set(id, Math.min(2.4, Math.max(0.7, ctx.measureText(text).width / text.length / 50)));
    }
    ready?.();
    return true;
  } catch {
    link.remove();
    loading.delete(id);
    return false;
  }
}
