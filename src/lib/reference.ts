import { contrast, textOn } from "./color";
import { openImage } from "./image";
import type { Brand, BrandColors, Look, Reference } from "./types";

type Rgb = [number, number, number];
const hex = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
const far = (a: Rgb, b: Rgb) => Math.hypot((a[0] - b[0]) * 0.55, (a[1] - b[1]) * 0.75, (a[2] - b[2]) * 0.4);
const strength = (c: Rgb) => Math.max(...c) - Math.min(...c);
const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Rgb;

/** The few colors that make up most of the picture, largest first. */
function groups(px: Uint8ClampedArray): { c: Rgb; share: number }[] {
  const bins = new Map<number, { sum: Rgb; n: number }>();
  for (let i = 0; i < px.length; i += 4) {
    const key = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
    const b = bins.get(key) ?? { sum: [0, 0, 0] as Rgb, n: 0 };
    for (let k = 0; k < 3; k++) b.sum[k] += px[i + k];
    b.n++;
    bins.set(key, b);
  }
  const out: { c: Rgb; n: number }[] = [];
  for (const { sum, n } of [...bins.values()].sort((a, b) => b.n - a.n)) {
    const c = sum.map((v) => v / n) as Rgb;
    const near = out.find((g) => far(g.c, c) < 26);
    if (near) near.n += n;
    else out.push({ c, n });
  }
  const total = px.length / 4;
  return out.map((g) => ({ c: g.c, share: g.n / total })).filter((g) => g.share > 0.006).sort((a, b) => b.share - a.share);
}

function colorsOf(px: Uint8ClampedArray): { colors: BrandColors; on: Look["on"]; ground: Rgb } {
  const found = groups(px);
  const ground = found[0]?.c ?? [255, 255, 255];
  const white: Rgb = [255, 255, 255];
  // Pale and close to white. A soft yellow is a color, not paper.
  const light = (c: Rgb) => contrast(hex(c), "#FFFFFF") < 1.35 && strength(c) < 45;
  const rest = found.slice(1);
  // The largest color is the brand's main one, unless the design sits on a light page.
  const main = light(ground) ? (rest.filter((g) => !light(g.c)).sort((a, b) => b.share * (40 + strength(b.c)) - a.share * (40 + strength(a.c)))[0]?.c ?? [25, 25, 25]) : ground;
  const accent = found.filter((g) => far(g.c, main) > 45 && !light(g.c)).sort((a, b) => strength(b.c) * Math.sqrt(b.share) - strength(a.c) * Math.sqrt(a.share))[0]?.c;
  const page = light(ground) ? ground : (rest.find((g) => light(g.c))?.c ?? mix(main, white, 0.93));
  return {
    colors: { main: hex(main), accent: accent ? hex(accent) : textOn(hex(main)) === "#FFFFFF" ? hex(mix(main, white, 0.62)) : "#191919", background: hex(page) },
    on: light(ground) ? "background" : "main",
    ground,
  };
}

/** Where the words and shapes sit, from how far each row strays from the background. */
function placing(px: Uint8ClampedArray, w: number, h: number, ground: Rgb): Pick<Look, "align" | "place"> {
  const rows: { y: number; left: number; right: number; n: number }[] = [];
  const edge = Math.round(w * 0.04);
  for (let y = edge; y < h - edge; y++) {
    let left = -1, right = -1, n = 0;
    for (let x = edge; x < w - edge; x++) {
      const i = (y * w + x) * 4;
      if (far([px[i], px[i + 1], px[i + 2]], ground) < 55) continue;
      if (left < 0) left = x;
      right = x;
      n++;
    }
    if (n > 1) rows.push({ y, left, right: w - 1 - right, n });
  }
  const total = rows.reduce((s, r) => s + r.n, 0);
  if (!total) return { align: "left", place: "top" };
  const middle = rows.reduce((s, r) => s + r.y * r.n, 0) / total / h;
  // Lines that don't fill the width show whether they start at the same edge or share a middle.
  const short = rows.filter((r) => r.left + r.right > w * 0.2);
  const even = short.filter((r) => Math.abs(r.left - r.right) < w * 0.08).length;
  return { align: short.length > 3 && even / short.length > 0.6 ? "center" : "left", place: middle < 0.42 ? "top" : middle > 0.58 ? "bottom" : "middle" };
}

/** Reads the style of a picture: its colors, and where things sit. It runs in the browser, and the picture isn't sent anywhere. */
export async function readReference(file: Blob, brand: Brand, link: string | null): Promise<Reference> {
  const bmp = await openImage(file);
  const draw = (width: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(width, bmp.width);
    canvas.height = Math.max(1, Math.min(width * 2.5, Math.round((bmp.height / bmp.width) * canvas.width)));
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return { canvas, ctx };
  };
  const { canvas, ctx } = draw(160);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { colors, on, ground } = colorsOf(data);
  const look: Look = { id: "reference", ...placing(data, canvas.width, canvas.height, ground), mark: "none", weight: 700, caps: false, on };
  const image = draw(420).canvas.toDataURL("image/jpeg", 0.8);
  bmp.close();
  return { image, link, look, colors, own: brand.reference?.own ?? { colors: brand.colors, look: brand.look ?? null } };
}
