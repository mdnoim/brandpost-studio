"use client";

import type { ComponentType } from "react";
import type { PostVideoProps } from "@/components/video/post-video";
import { ensureFont, fontOf } from "./fonts";
import type { Brand, Slide } from "./types";
import { FPS, VIDEO_SIZES, timeline, type VideoSize } from "./video-timing";

/** Everything here runs in the visitor's browser. The heavy parts load only when someone exports. */
const W = 1080;
const H = 1350;

/** The text is passed on, so letters outside Latin are fetched before anything is drawn. */
async function loadFonts(brand: Brand, text: unknown) {
  const ids = [brand.font, ...(brand.art ? Object.values(brand.art.fonts) : [])].filter((f) => f !== null);
  await Promise.all(ids.map(ensureFont));
  const faces = [...new Set(ids.flatMap((f) => [fontOf(f).heading, fontOf(f).body]))];
  const sample = `Aa’é${brand.name}${brand.headline}${typeof text === "string" ? text : JSON.stringify(text)}`;
  await Promise.all(faces.flatMap((f) => [400, 600, 700].map((w) => document.fonts.load(`${w} 40px ${f}`, sample))));
}

async function drawSlide(brand: Brand, slides: Slide[], index: number, scale: number) {
  const [{ renderStillOnWeb }, { SlideStill }] = await Promise.all([import("@remotion/web-renderer"), import("@/components/slide-still")]);
  return renderStillOnWeb({
    composition: { id: "slide", component: SlideStill as unknown as ComponentType<Record<string, unknown>>, width: W, height: H, fps: FPS, durationInFrames: 1 },
    inputProps: { brand, slides, index },
    frame: 0,
    scale,
  });
}

export async function slidePng(brand: Brand, slides: Slide[], index: number): Promise<Blob> {
  await loadFonts(brand, slides);
  return (await drawSlide(brand, slides, index, 1)).blob({ format: "png" });
}

/** Small previews for the captions PDF. */
export async function slideJpg(brand: Brand, slides: Slide[], index: number): Promise<Blob> {
  await loadFonts(brand, slides);
  return (await drawSlide(brand, slides, index, 0.6)).blob({ format: "jpeg", quality: 0.9 });
}
export async function videoFrameJpg(props: PostVideoProps): Promise<Blob> {
  const [{ renderStillOnWeb }, { PostVideo }] = await Promise.all([import("@remotion/web-renderer"), import("@/components/video/post-video"), loadFonts(props.brand, [props.hook, props.script])]);
  const { frames } = timeline(props.hook, props.script);
  const still = await renderStillOnWeb({
    composition: { id: "frame", component: PostVideo as ComponentType<Record<string, unknown>>, width: W, height: H, fps: FPS, durationInFrames: frames },
    inputProps: props,
    frame: Math.min(60, frames - 1),
    scale: 0.6,
  });
  return still.blob({ format: "jpeg", quality: 0.9 });
}

/** One 4:5 page per slide, the way LinkedIn takes documents. Drawn at double size so type stays sharp. */
export async function carouselPdf(brand: Brand, slides: Slide[], title: string, onProgress: (done: number) => void): Promise<Blob> {
  const [{ PDFDocument }] = await Promise.all([import("pdf-lib"), loadFonts(brand, slides)]);
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setAuthor(brand.name);
  for (let i = 0; i < slides.length; i++) {
    const jpg = await (await drawSlide(brand, slides, i, 2)).blob({ format: "jpeg", quality: 0.93 });
    const img = await pdf.embedJpg(await jpg.arrayBuffer());
    pdf.addPage([W, H]).drawImage(img, { x: 0, y: 0, width: W, height: H });
    onProgress(i + 1);
  }
  return new Blob([(await pdf.save()) as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
}

export class CannotMakeVideo extends Error {}

export async function canMakeVideo() {
  const { canRenderMediaOnWeb } = await import("@remotion/web-renderer");
  const { w: width, h: height } = VIDEO_SIZES.feed;
  return (await canRenderMediaOnWeb({ width, height, container: "mp4", videoCodec: "h264", muted: true })).canRender;
}

export async function videoMp4(props: PostVideoProps, size: VideoSize, signal: AbortSignal, onProgress: (p: number) => void): Promise<Blob> {
  const [{ renderMediaOnWeb, canRenderMediaOnWeb }, { PostVideo }] = await Promise.all([import("@remotion/web-renderer"), import("@/components/video/post-video"), loadFonts(props.brand, [props.hook, props.script])]);
  const { w: width, h: height } = VIDEO_SIZES[size];
  const muted = !props.music && !props.voice;
  // H.264 with AAC plays everywhere, so nothing else is offered.
  const check = await canRenderMediaOnWeb({ width, height, container: "mp4", videoCodec: "h264", audioCodec: muted ? undefined : "aac", muted });
  if (!check.canRender) throw new CannotMakeVideo(check.issues.map((i) => i.message).join(" "));
  const { frames } = timeline(props.hook, props.script, props.voice ? props.voiceSeconds : undefined);
  const result = await renderMediaOnWeb({
    composition: { id: "post", component: PostVideo as ComponentType<Record<string, unknown>>, width, height, fps: FPS, durationInFrames: frames },
    inputProps: props,
    container: "mp4",
    videoCodec: "h264",
    videoBitrate: "high",
    ...(!muted && { audioCodec: "aac" as const }),
    muted,
    signal,
    onProgress: ({ progress }) => onProgress(progress),
    // Remotion is free for individuals and small teams. See README.
    licenseKey: "free-license",
  });
  return result.getBlob();
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
