"use client";

import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { contrast, textOn } from "@/lib/color";
import { fontOf, widthOf } from "@/lib/fonts";
import type { Brand, Script, Surface } from "@/lib/types";
import { curly } from "@/lib/typography";
import { captions, timeline, type Scene } from "@/lib/video-timing";
import { fit } from "../slide-design";
import { Portrait } from "../ui";

export interface PostVideoProps extends Record<string, unknown> {
  brand: Brand;
  hook: string;
  script: Script;
  music: boolean;
  /** A local object URL */
  voice: string | null;
  voiceSeconds?: number;
}

const out = Easing.bezier(0.16, 1, 0.3, 1);
const both = Easing.bezier(0.76, 0, 0.18, 1);
const run = (f: number, from: number, length: number, a: number, b: number, easing = out) =>
  interpolate(f, [from, from + length], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

const POINT_ON: Surface[] = ["background", "main", "background"];
const MARGIN = 84;

/**
 * One circle in the accent color carries the whole film: it sits behind the hook, holds the number
 * of each point, and in the end grows until it is the background.
 */
export function PostVideo({ brand, hook, script, music, voice, voiceSeconds }: PostVideoProps) {
  const frame = useCurrentFrame();
  const { height, durationInFrames } = useVideoConfig();
  const tall = height > 1500;
  const top = tall ? 230 : 84;
  const bottom = tall ? 330 : 84;
  const { scenes } = timeline(hook, script, voiceSeconds);
  const { colors } = brand;
  const surface = (i: number): Surface => (i === 0 ? "main" : i === scenes.length - 1 ? "accent" : POINT_ON[(i - 1) % 3]);
  const now = Math.max(0, scenes.findLastIndex((s) => frame >= s.from));

  // Where the circle rests in each scene.
  const rest = (i: number) => (i === 0 ? { x: 930, y: height - bottom - 190, r: 300 } : i === scenes.length - 1 ? { x: 540, y: height / 2, r: height * 0.72 } : { x: MARGIN + 165, y: top + 240, r: 165 });
  const moved = now === 0 ? 1 : run(frame, scenes[now].from, now === scenes.length - 1 ? 26 : 22, 0, 1, both);
  const [a, b] = [rest(Math.max(0, now - 1)), rest(now)];
  const drift = Math.sin(frame / 26) * 7;
  const circle = { x: a.x + (b.x - a.x) * moved, y: a.y + (b.y - a.y) * moved + (now === scenes.length - 1 ? drift * (1 - moved) : drift), r: a.r + (b.r - a.r) * moved };
  const grow = run(frame, 6, 26, 0, 1);

  // While the next color rises, the text colors still belong to whichever is under them.
  const bg = colors[surface(now)];
  const footOn = now === scenes.length - 1 && moved < 0.6 ? colors[surface(now - 1)] : bg;

  return (
    <AbsoluteFill style={{ background: colors[surface(Math.max(0, now - 1))], fontFamily: fontOf(brand.font).body, overflow: "hidden" }}>
      {now < scenes.length - 1 && <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: now === 0 ? height : run(frame, scenes[now].from, 18, 0, height, both), background: bg }} />}
      <div style={{ position: "absolute", left: circle.x - circle.r * grow, top: circle.y - circle.r * grow, width: circle.r * 2 * grow, height: circle.r * 2 * grow, borderRadius: circle.r * grow, background: colors.accent }} />

      {scenes.map((s, i) => {
        const f = frame - s.from;
        if (f < 0 || f >= s.frames) return null;
        const p = { brand, scene: s, f, on: colors[surface(i)], top, bottom, height };
        return s.kind === "hook" ? <Opening key={i} {...p} /> : s.kind === "end" ? <Ending key={i} {...p} /> : <Point key={i} {...p} n={i} />;
      })}

      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: top - 34, display: "flex", gap: 10 }}>
        {scenes.map((s, i) => (
          <div key={i} style={{ position: "relative", height: 7, flex: s.frames, borderRadius: 4, overflow: "hidden", background: soft(footOn) }}>
            <div style={{ position: "absolute", left: 0, top: 0, height: 7, width: `${interpolate(frame, [s.from, s.from + s.frames], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`, background: textOn(footOn) }} />
          </div>
        ))}
      </div>
      {now < scenes.length - 1 && (
        <div style={{ position: "absolute", left: MARGIN, bottom, display: "flex", alignItems: "center", gap: 22, color: textOn(bg), opacity: run(frame, 24, 14, 0, 1) }}>
          <div style={{ width: 76, height: 76 }}><Portrait brand={brand} on={bg} className="size-full" /></div>
          <span style={{ fontSize: 36, fontWeight: 700 }}>{brand.name}</span>
        </div>
      )}

      {voice && <Audio src={voice} />}
      {music && <Audio src="/audio/soft-bed.mp3" volume={(f) => (voice ? 0.16 : 0.55) * interpolate(f, [0, 30, durationInFrames - 50, durationInFrames - 2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />}
    </AbsoluteFill>
  );
}

const soft = (on: string) => (textOn(on) === "#FFFFFF" ? "rgba(255,255,255,0.32)" : "rgba(25,25,25,0.2)");

interface PartProps { brand: Brand; scene: Scene; f: number; on: string; top: number; bottom: number; height: number }

/** Words rise out of their own line, one after another. */
function Rise({ text, f, start = 0, step = 2, size, leading = 1.04, font, color }: { text: string; f: number; start?: number; step?: number; size: number; leading?: number; font: string; color: string }) {
  return (
    <div style={{ fontFamily: font, fontSize: size, fontWeight: 700, lineHeight: leading, letterSpacing: "-0.024em", color, display: "flex", flexWrap: "wrap", columnGap: size * 0.24 }}>
      {curly(text).split(/\s+/).filter(Boolean).map((w, i) => (
        <span key={i} style={{ display: "block", overflow: "hidden", paddingBottom: size * 0.16, marginBottom: -size * 0.16, paddingRight: size * 0.04, marginRight: -size * 0.04 }}>
          <span style={{ display: "block", transform: `translateY(${run(f, start + i * step, 16, size * 1.3, 0)}px)` }}>{w}</span>
        </span>
      ))}
    </div>
  );
}

const leave = (f: number, frames: number) => run(f, frames - 9, 9, 0, -46, Easing.in(Easing.cubic));
const fade = (f: number, frames: number) => run(f, frames - 9, 9, 1, 0);

function Opening({ brand, scene, f, on, top, height }: PartProps) {
  const size = fit(scene.title, height > 1500 ? 15 : 13.6, 84 / widthOf(brand.font), height > 1500 ? 82 : 62) * 10.8;
  return (
    <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: top + 46, opacity: fade(f, scene.frames), transform: `translateY(${leave(f, scene.frames)}px)` }}>
      <Rise text={scene.title} f={f} start={4} step={3} size={size} font={fontOf(brand.font).heading} color={textOn(on)} />
    </div>
  );
}

function Point({ brand, scene, f, on, top, bottom, height, n }: PartProps & { n: number }) {
  const { accent, main } = brand.colors;
  const groups = captions(scene.say, scene.frames);
  const at = groups.findLastIndex((g) => f >= g.from);
  const g = groups[at];
  const title = fit(scene.title || " ", height > 1500 ? 10.6 : 9.6, 84 / widthOf(brand.font), 24) * 10.8;
  const lit = contrast(accent, on) >= 1.9 ? accent : main;
  const spoken = g ? g.words.findLastIndex((_, i) => f - g.from >= (i / g.words.length) * g.frames * 0.9) : 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height, opacity: fade(f, scene.frames) }}>
      <div style={{ position: "absolute", left: MARGIN, top: top + 75, width: 330, height: 330, overflow: "hidden", borderRadius: 165 }}>
        <div style={{ fontFamily: fontOf(brand.font).heading, fontSize: 230, fontWeight: 700, lineHeight: "330px", letterSpacing: "-0.05em", textAlign: "center", color: textOn(accent), transform: `translateY(${run(f, 12, 18, 300, 0)}px)` }}>{n}</div>
      </div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: top + 460 }}>
        <Rise text={scene.title} f={f} start={8} size={title} font={fontOf(brand.font).heading} color={textOn(on)} />
      </div>
      {g && (
        <div style={{ position: "absolute", left: MARGIN - 14, right: MARGIN, bottom: bottom + 130, height: 212, display: "flex", flexWrap: "wrap", alignContent: "flex-start", rowGap: 4, fontSize: 86, fontWeight: 650, lineHeight: 1.14, letterSpacing: "-0.015em", color: textOn(on), transform: `translateY(${run(f, g.from, 7, 16, 0)}px)`, opacity: run(f, g.from, 4, 0, 1) }}>
          {g.words.map((w, i) => (
            <span key={`${at}-${i}`} style={{ padding: "4px 14px 8px", borderRadius: 16, ...(i === spoken && { background: lit, color: textOn(lit) }) }}>{curly(w)}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function Ending({ brand, scene, f, on, top, bottom, height }: PartProps) {
  const color = textOn(on);
  const tall = height > 1500;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height, color, opacity: run(f, 10, 8, 0, 1) }}>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: top + 46 }}>
        <Rise text={scene.title} f={f} start={14} size={fit(scene.title || " ", 12.4, 84 / widthOf(brand.font), tall ? 78 : 58) * 10.8} font={fontOf(brand.font).heading} color={color} />
      </div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, bottom, display: "flex", alignItems: "center", gap: 34, transform: `translateY(${run(f, 22, 20, 60, 0)}px)`, opacity: run(f, 22, 10, 0, 1) }}>
        <div style={{ width: 190, height: 190, flexShrink: 0 }}><Portrait brand={brand} on={on} className="size-full" /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.2 }}>{brand.name}</div>
          <div style={{ marginTop: 6, fontSize: 32, lineHeight: 1.3 }}>{brand.headline}</div>
        </div>
      </div>
    </div>
  );
}
