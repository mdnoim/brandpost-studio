"use client";

import { dayMonth, longDate, weekdayIndex } from "./dates";
import { CannotMakeVideo, canMakeVideo, carouselPdf, slidePng, videoMp4 } from "./export-media";
import { FORMAT_LABEL, WEEKDAYS } from "./options";
import { promptOf, visualOf } from "./prompt";
import { hasPlaceholder } from "./rules";
import { brandFor, designOf, scriptOf, slidesOf } from "./slides";
import { contentOf } from "./store";
import type { Brand, PlanPost, Workspace } from "./types";
import { VIDEO_SIZES } from "./video-timing";
import { readVoice } from "./voice";

/** The post as it goes into LinkedIn. The first comment is posted separately. */
export function fullPost(p: PlanPost) {
  const c = contentOf(p);
  return [p.hook, c.caption, c.cta, c.hashtags].map((x) => x.trim()).filter(Boolean).join("\n\n");
}

/** What still stands between this post and posting it. Null means it's ready. */
export function missing(brand: Pick<Brand, "visual">, p: PlanPost): string | null {
  const c = contentOf(p);
  if (!p.hook.trim() || !c.caption.trim()) return "Not written yet";
  const kind = visualOf(brand, p);
  if (kind === "none") return [fullPost(p), c.firstComment].some(hasPlaceholder) ? "Add your example" : null;
  if (p.format === "carousel" && !c.slides) return "No slides yet";
  if (p.format === "video" && !hasScript(p)) return "No script yet";
  const text = [fullPost(p), c.firstComment];
  if (p.format === "image" && c.design) text.push(c.design.title, c.design.body);
  if (p.format === "carousel") c.slides?.forEach((s) => text.push(s.title, s.body));
  if (p.format === "video" && c.script) text.push(...c.script.points.flatMap((x) => [x.title, x.say]), c.script.cta);
  return text.some(hasPlaceholder) ? "Add your example" : null;
}
const hasScript = (p: PlanPost) => Boolean(p.content?.script?.points.every((x) => x.say.trim()));

/** Changes when the post or the look changes, so "Exported" never describes an old version. */
export function fingerprint(brand: Brand, p: PlanPost) {
  const text = JSON.stringify([p.date, p.format, p.hook, p.content, p.visual, p.prompt, p.art, brand.visual, p.video, brand.name, brand.headline, brand.colors, brand.font, brand.look, brand.photo?.slice(-60), p.photo?.slice(-60), brand.headshot?.length ?? 0, brand.headshot?.slice(-60)]);
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${h.toString(36)}-${text.length}`;
}

const pillarName = (ws: Workspace, p: PlanPost) => ws.strategy?.pillars.find((x) => x.id === p.pillarId)?.name ?? "";
const NL = "\r\n";

/** Opens in Excel, Google Sheets and Numbers. */
export function captionsCsv(ws: Workspace, posts: PlanPost[]): Blob {
  const cell = (s: string) => {
    // A leading = + - or @ would run as a formula in a spreadsheet.
    const safe = /^[=+\-@\t]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const rows = [
    ["Date", "Day", "Format", "Pillar", "Hook", "Caption", "Call to action", "Hashtags", "First comment", "Whole post", "Picture prompt"],
    ...posts.map((p) => {
      const c = contentOf(p);
      return [p.date, WEEKDAYS[weekdayIndex(p.date)], FORMAT_LABEL[p.format], pillarName(ws, p), p.hook, c.caption, c.cta, c.hashtags, c.firstComment, fullPost(p), visualOf(ws.brand, p) === "prompt" ? promptOf(ws, p) : ""];
    }),
  ];
  // The mark at the start tells Excel the file is UTF-8.
  return new Blob([`\uFEFF${rows.map((r) => r.map(cell).join(",")).join(NL)}${NL}`], { type: "text/csv;charset=utf-8" });
}

/** Posts that have something to put in the ZIP. */
export const hasDesign = (b: Pick<Brand, "visual">, p: PlanPost, videos: boolean) =>
  visualOf(b, p) !== "design" ? visualOf(b, p) === "prompt" && Boolean(p.hook.trim()) : p.format === "image" ? Boolean(p.hook.trim() || p.content?.design) : p.format === "carousel" ? Boolean(p.content?.slides) : p.format === "video" ? videos && hasScript(p) : false;

export interface ZipResult {
  blob: Blob;
  included: PlanPost[];
  /** Said to the user when something couldn't be used. */
  notes: string[];
}

/** One folder per post: the files to upload, and the words to paste. */
export async function designsZip(ws: Workspace, posts: PlanPost[], videos: boolean, signal: AbortSignal, onStep: (text: string, share: number) => void): Promise<ZipResult> {
  const isVideo = (p: PlanPost) => p.format === "video" && visualOf(ws.brand, p) === "design";
  const todo = posts.filter((p) => hasDesign(ws.brand, p, videos));
  // Checked first, so nobody waits for the drawings and then finds out.
  if (todo.some(isVideo) && !(await canMakeVideo())) throw new CannotMakeVideo();
  const { strToU8, zipSync } = await import("fflate");
  const bytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
  const files: Record<string, Uint8Array> = {};
  const notes: string[] = [];
  // A video takes far longer than a drawing, so it fills more of the bar.
  const weight = (p: PlanPost) => (isVideo(p) ? 12 : 1);
  const total = todo.reduce((n, p) => n + weight(p), 0);
  let done = 0;

  for (const [n, p] of todo.entries()) {
    signal.throwIfAborted();
    const step = (part = 0) => onStep(`${isVideo(p) ? "Video" : visualOf(ws.brand, p) === "prompt" ? "Prompt" : "Design"} for ${dayMonth(p.date)}, ${n + 1} of ${todo.length}`, (done + part * weight(p)) / total);
    step();
    const dir = `${p.date}-${p.format}/`;
    const c = contentOf(p);
    files[`${dir}post.txt`] = strToU8([longDate(p.date), fullPost(p), c.firstComment.trim() && `FIRST COMMENT${NL}${c.firstComment.trim()}`].filter(Boolean).join("\n\n").replace(/\r?\n/g, NL));
    if (visualOf(ws.brand, p) === "prompt") {
      files[`${dir}prompt.txt`] = strToU8(promptOf(ws, p).replace(/\r?\n/g, NL));
      done += weight(p);
      continue;
    }
    if (p.format === "image") files[`${dir}design.png`] = await bytes(await slidePng(brandFor(ws, p), [designOf(p)], 0));
    if (p.format === "carousel") {
      const slides = slidesOf(p);
      files[`${dir}carousel.pdf`] = await bytes(await carouselPdf(brandFor(ws, p), slides, p.hook, (d) => step((d / slides.length) * 0.6)));
      for (let i = 0; i < slides.length; i++) {
        signal.throwIfAborted();
        files[`${dir}slide-${i + 1}.png`] = await bytes(await slidePng(brandFor(ws, p), slides, i));
      }
    }
    if (p.format === "video") {
      const { music = false, voice = null } = p.video ?? {};
      const recording = voice && (await readVoice(ws.id, p.id));
      if (voice && !recording) notes.push(`The voiceover for ${dayMonth(p.date)} isn’t in this browser any more, so that video has none.`);
      const url = recording ? URL.createObjectURL(recording) : null;
      try {
        const props = { brand: brandFor(ws, p), hook: p.hook, script: scriptOf(p), music, voice: url, voiceSeconds: url ? voice?.seconds : undefined };
        const { w, h } = VIDEO_SIZES.feed;
        files[`${dir}video-${w}x${h}.mp4`] = await bytes(await videoMp4(props, "feed", signal, step));
      } finally {
        if (url) URL.revokeObjectURL(url);
      }
    }
    done += weight(p);
  }
  signal.throwIfAborted();
  onStep("Packing the ZIP", 1);
  // PNG, PDF and MP4 are already compressed.
  return { blob: new Blob([zipSync(files, { level: 0 }) as Uint8Array<ArrayBuffer>], { type: "application/zip" }), included: todo, notes };
}
