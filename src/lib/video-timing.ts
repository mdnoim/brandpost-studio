import type { Script } from "./types";

export const FPS = 30;
export const VIDEO_SIZES = { feed: { w: 1080, h: 1350, label: "Feed 4:5" }, tall: { w: 1080, h: 1920, label: "Full screen 9:16" } } as const;
export type VideoSize = keyof typeof VIDEO_SIZES;
export const MIN_SECONDS = 30;
export const MAX_SECONDS = 45;
/** With an uploaded voiceover the video is as long as the recording, up to this. */
export const MAX_VOICE_SECONDS = 60;

const WORDS_PER_SECOND = 2.6;
const BREATH = 0.9; // seconds of stillness per scene

export interface Scene {
  kind: "hook" | "point" | "end";
  title: string;
  say: string;
  from: number;
  frames: number;
}
export interface Caption {
  words: string[];
  from: number;
  frames: number;
}

const count = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** Splits the running time between scenes by how much is said in each. */
export function timeline(hook: string, script: Script, voiceSeconds?: number): { scenes: Scene[]; frames: number; natural: number } {
  const raw = [
    { kind: "hook" as const, title: hook, say: hook },
    ...script.points.map((p) => ({ kind: "point" as const, title: p.title, say: p.say })),
    { kind: "end" as const, title: script.cta, say: script.cta },
  ];
  const lengths = raw.map((s) => Math.max(1.6, count(s.say) / WORDS_PER_SECOND) + BREATH);
  const natural = lengths.reduce((a, b) => a + b, 0);
  const total = voiceSeconds ? Math.min(voiceSeconds + 0.6, MAX_VOICE_SECONDS) : Math.min(Math.max(natural, MIN_SECONDS), MAX_SECONDS);
  let at = 0;
  const scenes = raw.map((s, i) => {
    const end = Math.round((lengths.slice(0, i + 1).reduce((a, b) => a + b, 0) / natural) * total * FPS);
    const scene = { ...s, from: at, frames: end - at };
    at = end;
    return scene;
  });
  return { scenes, frames: at, natural };
}

/** Short caption groups that break at punctuation, timed by length. */
export function captions(say: string, frames: number): Caption[] {
  const list: string[][] = [];
  // Break at punctuation first, then split long stretches into even pieces.
  for (const clause of say.trim().split(/(?<=[.!?,:;])\s+/).filter(Boolean)) {
    const words = clause.split(/\s+/);
    const pieces = Math.max(Math.ceil(words.length / 5), Math.ceil(clause.length / 28));
    for (let i = 0; i < pieces; i++) {
      const part = words.slice(Math.round((i * words.length) / pieces), Math.round(((i + 1) * words.length) / pieces));
      if (part.length) list.push(part);
    }
  }
  // A word on its own joins its neighbour in the same sentence.
  for (let i = list.length - 1; i > 0; i--) {
    const before = list[i - 1];
    if (list[i].length === 1 && !/[.!?]$/.test(before[before.length - 1]) && before.length < 5) before.push(...list.splice(i, 1)[0]);
  }
  const lead = 14;
  const room = frames - lead - 12;
  const weight = (g: string[]) => g.join(" ").length + 4;
  const all = list.reduce((n, g) => n + weight(g), 0);
  let used = 0;
  return list.map((g, i) => {
    const from = lead + Math.round((used / all) * room);
    used += weight(g);
    const end = i === list.length - 1 ? frames : lead + Math.round((used / all) * room);
    return { words: g, from, frames: end - from };
  });
}
