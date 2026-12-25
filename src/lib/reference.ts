import { contrast, textOn } from "./color";
import { googleFonts, googleId } from "./fonts";
import { openImage } from "./image";
import type { LookResult } from "./look-schema";
import { MAX_STYLES, postsIn } from "./grid";
import type { Brand, BrandColors, Look, PostStyle, Reference } from "./types";

type Rgb = [number, number, number];
const hex = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
const far = (a: Rgb, b: Rgb) => Math.hypot((a[0] - b[0]) * 0.55, (a[1] - b[1]) * 0.75, (a[2] - b[2]) * 0.4);
const strength = (c: Rgb) => Math.max(...c) - Math.min(...c);
const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Rgb;

/** The few colors that make up most of the picture, largest first. */
function groups(px: Uint8ClampedArray | number[]): { c: Rgb; share: number }[] {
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

function colorsOf(px: Uint8ClampedArray | number[]): { colors: BrandColors; on: Look["on"]; ground: Rgb } {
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

const CELL = 20;
/** Finds the photo: patches with many colors that aren't just letters on a plain background. */
function photoIn(px: Uint8ClampedArray, w: number, h: number): { slot: NonNullable<Look["photo"]>; inside: (x: number, y: number) => boolean } {
  const cols = Math.floor(w / CELL), rows = Math.floor(h / CELL);
  const busy: boolean[] = [];
  /** Each patch's main color, and whether it shades the way a photo does. A flat fill doesn't. */
  const tone: { c: Rgb; shaded: boolean }[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const cell: number[] = [];
      for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) { const i = ((r * CELL + y) * w + c * CELL + x) * 4; cell.push(px[i], px[i + 1], px[i + 2], 255); }
      const [a, b] = groups(cell);
      let odd = 0;
      for (let i = 0; i < cell.length; i += 4) {
        const p: Rgb = [cell[i], cell[i + 1], cell[i + 2]];
        if ((!a || far(p, a.c) > 13) && (!b || far(p, b.c) > 13)) odd++;
      }
      let range = 0;
      for (let k = 0; k < 3; k++) {
        let lo = 255, hi = 0;
        for (let i = k; i < cell.length; i += 4) { lo = Math.min(lo, cell[i]); hi = Math.max(hi, cell[i]); }
        range = Math.max(range, hi - lo);
      }
      tone.push({ c: a?.c ?? [255, 255, 255], shaded: range > 5 });
      busy.push(odd / (CELL * CELL) > 0.3);
    }
  // A patch counts when its neighbors agree, so single letters and icons drop out.
  const near = (r: number, c: number) => {
    let n = 0, all = 0;
    for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (y >= 0 && x >= 0 && y < rows && x < cols) { all++; if (busy[y * cols + x]) n++; }
    return n / all;
  };
  const map = busy.map((_, i) => near(Math.floor(i / cols), i % cols) >= 0.45);
  // Paint one flat color covers a good part of any design that isn't all photo.
  const flat = tone.filter((t) => !t.shaded);
  const page = flat.map((t) => ({ t, n: flat.filter((u) => far(u.c, t.c) < 1.6).length })).sort((a, b) => b.n - a.n)[0];
  if ((page?.n ?? 0) < tone.length * 0.1 && busy.some(Boolean)) return { slot: "full", inside: () => false };
  // Soft parts of a photo, such as a blurred wall, join the busy part they touch.
  const queue = map.flatMap((m, i) => (m ? [i] : []));
  if (queue.length > tone.length * 0.02)
    for (let i = queue.pop(); i !== undefined; i = queue.pop())
      for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const r = Math.floor(i / cols) + dr, c = (i % cols) + dc, j = r * cols + c;
        if (r < 0 || c < 0 || r >= rows || c >= cols || map[j] || !tone[j].shaded || !page || far(tone[j].c, page.t.c) < 9) continue;
        map[j] = true;
        queue.push(j);
      }
  const share = (r0: number, r1: number, c0: number, c1: number) => {
    let n = 0, all = 0;
    for (let r = Math.floor(r0 * rows); r < r1 * rows; r++) for (let c = Math.floor(c0 * cols); c < c1 * cols; c++) { all++; if (map[r * cols + c]) n++; }
    return all ? n / all : 0;
  };
  const whole = share(0, 1, 0, 1);
  const inside = (x: number, y: number) => map[Math.min(rows - 1, Math.floor(y / CELL)) * cols + Math.min(cols - 1, Math.floor(x / CELL))] ?? false;
  if (whole < 0.08) return { slot: "none", inside: () => false };
  const corners = [share(0, 0.2, 0, 0.2), share(0, 0.2, 0.8, 1), share(0.8, 1, 0, 0.2), share(0.8, 1, 0.8, 1)];
  if (whole > 0.62 || corners.filter((c) => c > 0.4).length > 2) return { slot: "full", inside: () => false };
  const lean = { top: share(0, 0.5, 0, 1) - share(0.5, 1, 0, 1), left: share(0, 1, 0, 0.5) - share(0, 1, 0.5, 1) };
  const edges = { top: share(0, 0.15, 0.1, 0.9), bottom: share(0.85, 1, 0.1, 0.9), left: share(0.1, 0.9, 0, 0.15), right: share(0.1, 0.9, 0.85, 1) };
  // A picture that touches no edge is a cut-out in the middle.
  if (Math.max(...Object.values(edges)) < 0.25) return { slot: "circle", inside };
  const vertical = lean.top > 0 ? "top" : "bottom", sideways = lean.left > 0 ? "left" : "right";
  return { slot: Math.abs(lean.top) >= Math.abs(lean.left) ? vertical : sideways, inside };
}

/** The largest flat shape, told apart by how much of its own box it fills. */
function shapeIn(px: Uint8ClampedArray, w: number, h: number, ground: Rgb, skip: (x: number, y: number) => boolean): { shape: NonNullable<Look["shape"]>; side: "left" | "right"; card: boolean; color: Rgb | null } {
  const none = { shape: "none" as const, side: "right" as const, card: false, color: null };
  const kept: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!skip(x, y)) { const i = (y * w + x) * 4; kept.push(px[i], px[i + 1], px[i + 2], 255); }
  for (const g of groups(kept).filter((g) => far(g.c, ground) > 14 && g.share > 0.05).slice(0, 3)) {
    let x0 = w, x1 = 0, y0 = h, y1 = 0, n = 0;
    // Thin strokes are letters. Only pixels with the same color around them count.
    const same = (x: number, y: number) => { const i = (Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4; return far([px[i], px[i + 1], px[i + 2]], g.c) < 18; };
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      if (skip(x, y) || !same(x, y) || !same(x - 9, y) || !same(x + 9, y) || !same(x, y - 9) || !same(x, y + 9)) continue;
      n += 4; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const bw = x1 - x0, bh = y1 - y0;
    if (n < w * h * 0.035 || bw < w * 0.12 || bh < h * 0.08) continue;
    const fill = n / (bw * bh), ratio = bw / bh;
    const side = (x0 + x1) / 2 < w * 0.45 ? "left" : "right";
    const clear = x0 > w * 0.03 && x1 < w * 0.97 && y0 > h * 0.03 && y1 < h * 0.97;
    if (clear && bw > w * 0.55 && bh > h * 0.25 && fill > 0.55) return { ...none, card: true };
    const sides = [x0 < w * 0.05, x1 > w * 0.95, y0 < h * 0.05, y1 > h * 0.95].filter(Boolean).length;
    if (bw > w * 0.85 && fill > 0.7) return { shape: "block", side, card: false, color: g.c };
    if (fill > 0.2 && fill < 0.52 && ratio > 0.7 && ratio < 1.4) return { shape: "ring", side, card: false, color: g.c };
    if (ratio > 0.6 && ratio < 1.6 && fill > 0.52 && fill < (sides > 1 ? 0.97 : 0.88)) return { shape: "circle", side, card: false, color: g.c };
    if (ratio <= 0.95 && fill >= 0.8) return { shape: "arch", side, card: false, color: g.c };
  }
  return none;
}

/** Where the words sit, how big they are and their color, from how far each row strays from the background. */
function wordsIn(px: Uint8ClampedArray, w: number, h: number, ground: Rgb, skip: (x: number, y: number) => boolean): Pick<Look, "align" | "place" | "size" | "ink"> {
  const rows: { y: number; left: number; right: number; n: number }[] = [];
  const edge = Math.round(w * 0.04);
  const at = (x: number, y: number): Rgb => { const i = (y * w + x) * 4; return [px[i], px[i + 1], px[i + 2]]; };
  for (let y = edge; y < h - edge; y++) {
    let left = -1, right = -1, n = 0;
    for (let x = edge; x < w - edge; x++) {
      if (skip(x, y) || far(at(x, y), ground) < 55) continue;
      if (left < 0) left = x;
      right = x;
      n++;
    }
    if (n > 2) rows.push({ y, left, right: w - 1 - right, n });
  }
  const total = rows.reduce((s, r) => s + r.n, 0);
  if (!total) return { align: "left", place: "top" };
  const middle = rows.reduce((s, r) => s + r.y * r.n, 0) / total / h;
  // Lines that don't fill the width show whether they start at the same edge or share a middle.
  const short = rows.filter((r) => r.left + r.right > w * 0.2);
  const even = short.filter((r) => Math.abs(r.left - r.right) < w * 0.08).length;
  // The tallest unbroken line is the heading.
  let from = 0, best = [0, 0];
  rows.forEach((r, i) => {
    if (i && r.y !== rows[i - 1].y + 1) from = i;
    if (i - from > best[1] - best[0]) best = [from, i];
  });
  const tall = (best[1] - best[0] + 1) / w;
  const letters: number[] = [];
  for (const r of rows.slice(best[0], best[1] + 1)) for (let x = r.left; x < w - r.right; x++) if (!skip(x, r.y) && far(at(x, r.y), ground) >= 55) letters.push(...at(x, r.y), 255);
  const ink = groups(letters)[0]?.c;
  return {
    align: short.length > 6 && even / short.length > 0.6 ? "center" : "left",
    place: middle < 0.42 ? "top" : middle > 0.58 ? "bottom" : "middle",
    size: tall > 0.15 ? "large" : tall < 0.055 ? "small" : "medium",
    ink: ink && strength(ink) > 40 ? hex(ink) : null,
  };
}

/** Reads the style of a picture in the browser: its colors, and where the words, photo and shapes sit. */
function readStyle(bmp: ImageBitmap): { style: PostStyle; jpeg: string } {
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
  const { canvas, ctx } = draw(400);
  const { width: w, height: h } = canvas;
  const { data } = ctx.getImageData(0, 0, w, h);
  const photo = photoIn(data, w, h);
  // A photo's own colors aren't the design's, unless the photo is the background.
  const plain: number[] = [];
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (!photo.inside(x, y)) { const i = (y * w + x) * 4; plain.push(data[i], data[i + 1], data[i + 2], 255); }
  const { colors, on, ground } = colorsOf(plain.length > 400 ? plain : data);
  const full = photo.slot === "full";
  const { shape, side, card, color } = full ? { shape: "none" as const, side: "right" as const, card: false, color: null } : shapeIn(data, w, h, ground, photo.inside);
  const isShape = (x: number, y: number) => { const i = (y * w + x) * 4; return photo.inside(x, y) || (color !== null && far([data[i], data[i + 1], data[i + 2]], color) < 30); };
  const words = full ? { align: "left" as const, place: "bottom" as const } : wordsIn(data, w, h, ground, isShape);
  // The shape is drawn in the accent, so the accent takes its color.
  if (color && on === "background") colors.accent = hex(color);
  const look: Look = { id: "reference", ...words, mark: "none", weight: 700, caps: false, on: full ? "main" : on, photo: photo.slot, shape, shapeSide: side, card };
  const image = draw(760).canvas.toDataURL("image/jpeg", 0.82);
  const jpeg = draw(900).canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
  return { style: { image, look, colors }, jpeg };
}


/** Opens the pictures. One that shows a whole profile page gives each of its posts. */
async function posts(files: Blob[]): Promise<ImageBitmap[]> {
  const out: ImageBitmap[] = [];
  for (const file of files) {
    const bmp = await openImage(file);
    const k = Math.min(1, 1300 / bmp.width, 3000 / bmp.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const boxes = postsIn(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
    if (!boxes.length) { out.push(bmp); continue; }
    // A hair is trimmed off each side, so the gap between posts never shows.
    for (const b of boxes) { const t = b.w * 0.012; out.push(await createImageBitmap(bmp, Math.round((b.x + t) / k), Math.round((b.y + t) / k), Math.round((b.w - t * 2) / k), Math.round((b.h - t * 2) / k))); }
    bmp.close();
  }
  return out.slice(0, MAX_STYLES);
}

/** The posts side by side on one numbered sheet, so Claude can read them all in a single request. */
function sheet(list: ImageBitmap[]): string {
  const cols = Math.ceil(Math.sqrt(list.length)), tw = 300, th = 400, top = 34;
  const canvas = document.createElement("canvas");
  canvas.width = cols * (tw + 16);
  canvas.height = Math.ceil(list.length / cols) * (th + top + 12);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = "bold 26px sans-serif";
  list.forEach((b, i) => {
    const x = (i % cols) * (tw + 16) + 8, y = Math.floor(i / cols) * (th + top + 12) + top, k = Math.min(tw / b.width, th / b.height);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(String(i + 1), x, y - 7);
    ctx.drawImage(b, x, y, b.width * k, b.height * k);
  });
  for (const q of [0.82, 0.65, 0.45]) { const out = canvas.toDataURL("image/jpeg", q).split(",")[1]; if (out.length < 390_000) return out; }
  return canvas.toDataURL("image/jpeg", 0.25).split(",")[1];
}

/** Reads one picture as one style, or a profile page and several pictures as a set of them. `jpeg` is what Claude may look at. */
export async function readReference(files: Blob[], brand: Brand, link: string | null): Promise<{ reference: Reference; jpeg: string }> {
  const list = await posts(files);
  const read: { style: PostStyle; jpeg: string }[] = [];
  for (const bmp of list) {
    read.push(readStyle(bmp));
    // Lets the page breathe between posts.
    await new Promise((r) => setTimeout(r));
  }
  const many = read.length > 1;
  const jpeg = many ? sheet(list) : read[0].jpeg;
  list.forEach((b) => b.close());
  const own = brand.reference?.own ?? { colors: brand.colors, look: brand.look ?? null, font: brand.font };
  return { reference: { ...read[0].style, link, font: null, own, ...(many && { set: read.map((r) => r.style) }) }, jpeg };
}

/** Puts Claude's closer reading in place of the browser's. */
async function refine(style: PostStyle, r: LookResult): Promise<PostStyle> {
  const wanted = r.font?.trim().toLowerCase();
  const font = wanted && (await googleFonts().catch(() => [])).find(([name]) => name.toLowerCase() === wanted);
  const { align, place, size, caps, photo, shape, shapeSide, mark, highlight, card, on } = r;
  const up = (c: string) => c.toUpperCase();
  return {
    image: style.image,
    font: font ? googleId(font) : null,
    colors: { main: up(r.main), accent: up(r.accent), background: up(r.background) },
    look: { id: "reference", align, place, size, caps, photo, shape, shapeSide, mark, highlight, card, on, ink: r.ink && up(r.ink), weight: r.weight === "light" ? 400 : r.weight === "medium" ? 600 : 700 },
  };
}
export async function closer(reference: Reference, seen: LookResult[]): Promise<Reference> {
  const set = await Promise.all((reference.set ?? [reference]).map((s, i) => (seen[i] ? refine(s, seen[i]) : s)));
  return { ...reference, ...set[0], font: set[0].font ?? null, close: true, ...(reference.set && { set }) };
}
