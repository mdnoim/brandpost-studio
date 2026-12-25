"use client";

import type { PDFFont, PDFPage, RGB } from "pdf-lib";
import { dayMonth, dayNumber, longDate, weekdayIndex } from "./dates";
import { slideJpg, videoFrameJpg } from "./export-media";
import { FORMAT_LABEL, WEEKDAYS } from "./options";
import { visualOf } from "./prompt";
import { brandFor, designOf, scriptOf, slidesOf } from "./slides";
import { contentOf } from "./store";
import type { PlanPost, Workspace } from "./types";
import { curly } from "./typography";

/** A4, in points */
const W = 595.28;
const H = 841.89;
const M = 48;
const TEXT_W = 312;
const SIDE_X = 402;
const SIDE_W = W - M - SIDE_X;
const FLOOR = 64;

interface Face {
  font: PDFFont;
  has: Set<number>;
  /** The same typeface in the browser, for lines the embedded font can't write. */
  css: string;
}

/** Every post on its own page, with text that can be selected and copied. */
export async function captionsPdf(ws: Workspace, posts: PlanPost[], title: [string, string], onProgress: (done: number) => void): Promise<Blob> {
  const [{ PDFDocument, rgb }, { default: fontkit }] = await Promise.all([import("pdf-lib"), import("@pdf-lib/fontkit")]);
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`${ws.brand.name}, ${title.join(" ")}`);
  pdf.setAuthor(ws.brand.name);
  const face = async (file: string, css: string): Promise<Face> => {
    const r = await fetch(`/fonts/${file}`);
    if (!r.ok) throw new Error(`Font ${file} didn't load`);
    const font = await pdf.embedFont(await r.arrayBuffer(), { subset: true, features: { liga: false, calt: false } });
    return { font, has: new Set(font.getCharacterSet()), css };
  };
  const [body, bold, display, serif] = await Promise.all([
    face("inter-400.woff", '400 1px "Inter Variable", sans-serif'),
    face("inter-600.woff", '600 1px "Inter Variable", sans-serif'),
    face("inter-tight-700.woff", '700 1px "Inter Tight Variable", sans-serif'),
    face("instrument-serif-italic.woff", 'italic 400 1px "Instrument Serif", serif'),
  ]);
  const black = rgb(0, 0, 0);
  const white = rgb(1, 1, 1);
  const quiet = rgb(0.42, 0.44, 0.522);
  const hair = rgb(0.894, 0.91, 0.949);
  const blue = rgb(0, 0.58, 1);
  const yellow = rgb(1, 0.988, 0);

  const ctx = document.createElement("canvas").getContext("2d")!;
  const sized = (f: Face, size: number) => f.css.replace("1px", `${size}px`);
  const covers = (f: Face, s: string) => [...s].every((ch) => f.has.has(ch.codePointAt(0)!));
  const width = (f: Face, s: string, size: number) => {
    if (covers(f, s)) return f.font.widthOfTextAtSize(s, size);
    ctx.font = sized(f, size);
    return ctx.measureText(s).width;
  };

  function wrap(f: Face, text: string, size: number, max: number): string[] {
    const out: string[] = [];
    for (const para of text.replace(/\t/g, " ").split(/\r?\n/)) {
      let line = "";
      for (let word of para.split(/ +/)) {
        // Something longer than a whole line, such as a web address, breaks where it has to.
        while (width(f, word, size) > max) {
          let cut = [...word];
          while (cut.length > 1 && width(f, cut.join(""), size) > max) cut = cut.slice(0, -1);
          if (line) out.push(line);
          line = "";
          out.push(cut.join(""));
          word = word.slice(cut.join("").length);
        }
        const next = line ? `${line} ${word}` : word;
        if (width(f, next, size) > max) {
          out.push(line);
          line = word;
        } else line = next;
      }
      out.push(line);
    }
    return out;
  }

  async function write(page: PDFPage, f: Face, s: string, x: number, y: number, size: number, color: RGB = black) {
    if (!s) return;
    if (covers(f, s)) return page.drawText(s, { x, y, size, font: f.font, color });
    // Emoji and other scripts: the browser draws the line, and it goes in as a picture.
    const k = 4;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil((width(f, s, size) + 4) * k);
    canvas.height = Math.ceil(size * 1.7 * k);
    const c = canvas.getContext("2d")!;
    c.scale(k, k);
    c.font = sized(f, size);
    c.fillStyle = `rgb(${[color.red, color.green, color.blue].map((v) => Math.round(v * 255)).join(" ")})`;
    c.fillText(s, 0, size * 1.2);
    const png = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("No picture"))), "image/png"));
    page.drawImage(await pdf.embedPng(await png.arrayBuffer()), { x, y: y - size * 0.5, width: canvas.width / k, height: canvas.height / k });
  }

  // Cover
  const cover = pdf.addPage([W, H]);
  cover.drawRectangle({ x: 0, y: 0, width: W, height: H, color: blue });
  for (let x = 0; x <= W; x += W / 10) cover.drawLine({ start: { x, y: 0 }, end: { x, y: H }, thickness: 0.5, color: white, opacity: 0.26 });
  for (let y = H; y >= 0; y -= W / 10) cover.drawLine({ start: { x: 0, y }, end: { x: W, y }, thickness: 0.5, color: white, opacity: 0.26 });
  await write(cover, display, title[0], M, H - 178, 78, white);
  await write(cover, serif, title[1], M - 2, H - 268, 112, yellow);
  let y = H - 330;
  for (const l of wrap(bold, ws.brand.name, 20, W - 2 * M)) {
    await write(cover, bold, l, M, y, 20, white);
    y -= 27;
  }
  for (const l of wrap(body, ws.brand.headline, 13, 340)) {
    await write(cover, body, l, M, y, 13, white);
    y -= 19;
  }
  if (posts.length) await write(cover, bold, `${dayMonth(posts[0].date)} to ${dayMonth(posts[posts.length - 1].date)}. ${posts.length} ${posts.length === 1 ? "post" : "posts"}.`, M, y - 12, 13, white);
  await write(cover, body, "Brandpost Studio. Concept project, not made by or linked to LinkedIn.", M, 40, 9, white);

  for (const [n, p] of posts.entries()) {
    const c = contentOf(p);
    let page = pdf.addPage([W, H]);
    await write(page, display, WEEKDAYS[weekdayIndex(p.date)], M, H - 78, 32);
    await write(page, serif, `${dayNumber(p.date)} ${longDate(p.date).split(" ").pop()}`, M, H - 112, 36);
    const pillar = ws.strategy?.pillars.find((x) => x.id === p.pillarId)?.name;
    const foot = async (pg: PDFPage) => {
      pg.drawLine({ start: { x: M, y: 46 }, end: { x: W - M, y: 46 }, thickness: 0.75, color: hair });
      await write(pg, body, [FORMAT_LABEL[p.format], pillar].filter(Boolean).join(", "), M, 30, 8.5, quiet);
      const num = `${n + 1} of ${posts.length}`;
      await write(pg, body, num, W - M - width(body, num, 8.5), 30, 8.5, quiet);
    };
    await foot(page);

    // Side column: the design, then the hooks that weren't picked.
    let sy = H - 54;
    const art =
      visualOf(ws.brand, p) !== "design" ? null :
      p.format === "image" ? await slideJpg(brandFor(ws, p), [designOf(p)], 0) :
      p.format === "carousel" && c.slides ? await slideJpg(brandFor(ws, p), slidesOf(p), 0) :
      p.format === "video" && c.script ? await videoFrameJpg({ brand: brandFor(ws, p), hook: p.hook, script: scriptOf(p), music: false, voice: null }) : null;
    if (art) {
      const h = SIDE_W * 1.25;
      page.drawImage(await pdf.embedJpg(await art.arrayBuffer()), { x: SIDE_X, y: sy - h, width: SIDE_W, height: h });
      page.drawRectangle({ x: SIDE_X, y: sy - h, width: SIDE_W, height: h, borderColor: hair, borderWidth: 0.75 });
      sy -= h + 26;
    } else sy = H - 146;
    const others = c.hooks.filter((x) => x.trim() && x !== p.hook);
    if (others.length) {
      await write(page, bold, "Other hooks", SIDE_X, sy, 8.5, quiet);
      sy -= 16;
      for (const o of others) {
        for (const l of wrap(body, curly(o), 9.5, SIDE_W)) {
          if (sy < FLOOR) break;
          await write(page, body, l, SIDE_X, sy, 9.5);
          sy -= 14;
        }
        sy -= 7;
      }
    }

    y = H - 152;
    const block = async (f: Face, text: string, size: number, lead: number, label?: string) => {
      if (!text.trim()) return;
      const rows = wrap(f, text.trim(), size, TEXT_W);
      const room = async (need: number) => {
        if (y - need >= FLOOR) return;
        page = pdf.addPage([W, H]);
        await foot(page);
        await write(page, bold, `${longDate(p.date)}, continued`, M, H - 60, 9, quiet);
        y = H - 92;
      };
      if (label) {
        await room(16 + lead);
        await write(page, bold, label, M, y, 8.5, quiet);
        y -= 17;
      }
      for (const l of rows) {
        // Blank lines in a caption are part of how it reads.
        await room(l ? 0 : lead);
        await write(page, f, l, M, y, size);
        y -= l ? lead : lead * 0.62;
      }
      y -= 15;
    };
    await block(display, curly(p.hook) || "No hook yet", 17, 22);
    await block(body, c.caption || "Not written yet.", 10.5, 16.2);
    await block(bold, c.cta, 10.5, 16.2);
    await block(body, c.hashtags, 10.5, 16.2);
    await block(body, c.firstComment, 10.5, 16.2, "First comment");
    onProgress(n + 1);
  }
  return new Blob([(await pdf.save()) as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
}
