"use client";

import { del, get, set } from "idb-keyval";
import { useEffect, useState } from "react";
import { MAX_VOICE_SECONDS } from "./video-timing";

/** Uploaded voiceovers stay in this browser, next to the rest of the user's work. */
const key = (ws: string, post: string) => `brandpost-studio:voice:${ws}:${post}`;

export async function saveVoice(ws: string, post: string, file: File): Promise<{ seconds: number } | { problem: string }> {
  if (file.size > 20_000_000) return { problem: "That file is over 20 MB. Try an MP3 or M4A." };
  let seconds: number;
  try {
    const ctx = new OfflineAudioContext(1, 1, 44_100);
    seconds = (await ctx.decodeAudioData(await file.arrayBuffer())).duration;
  } catch {
    return { problem: "This browser can’t read that file. Use an MP3, M4A or WAV." };
  }
  if (seconds < 5) return { problem: "That recording is under 5 seconds." };
  if (seconds > MAX_VOICE_SECONDS) return { problem: `That recording is ${Math.round(seconds)} seconds. Keep it to ${MAX_VOICE_SECONDS} or less.` };
  try {
    await set(key(ws, post), file);
  } catch {
    return { problem: "This browser is out of storage space for the recording." };
  }
  return { seconds };
}
export const readVoice = (ws: string, post: string) => get<Blob>(key(ws, post)).catch(() => undefined);
export const removeVoice = (ws: string, post: string) => del(key(ws, post)).catch(() => {});

/** A playable address for the saved recording. `version` changes when a new file is uploaded. */
export function useVoice(ws: string, post: string, version: string | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!version) return;
    let live = true;
    let made: string | null = null;
    get<Blob>(key(ws, post)).then((b) => {
      if (live && b) setUrl((made = URL.createObjectURL(b)));
    }, () => {});
    return () => {
      live = false;
      setUrl(null);
      if (made) URL.revokeObjectURL(made);
    };
  }, [ws, post, version]);
  return version ? url : null;
}
