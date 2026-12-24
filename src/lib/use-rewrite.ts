"use client";

import { useState } from "react";
import { openParts, partsFor } from "./plan";
import { actions, contentOf, type Writing } from "./store";
import type { Part, PlanPost, Workspace } from "./types";
import { aiBrand, useAi } from "./use-ai";

const text = (p: PlanPost, part: Part) => {
  const c = contentOf(p);
  const v = part === "hook" ? c.hooks.join("\n") : c[part];
  if (!v || !p.content) return "";
  return `${part}: ${typeof v === "string" ? v : JSON.stringify(v)}`;
};
const join = (p: PlanPost, parts: Part[]) => parts.map((x) => text(p, x)).filter(Boolean).join("\n").slice(0, 5900);

/** Rewrites one part, one day or a week. Parts the user edited are left alone unless they asked for that exact part. */
export function useRewrite(ws: Workspace | null) {
  const { run, busy, error, clear } = useAi();
  const [doing, setDoing] = useState<string | null>(null);
  const [undo, setUndo] = useState<PlanPost[] | null>(null);

  async function rewrite(label: string, posts: PlanPost[], part?: Part) {
    if (!ws || busy) return;
    const jobs = posts.map((p) => ({ p, parts: part ? [part] : openParts(p) })).filter((j) => j.parts.length);
    if (!jobs.length) return;
    setDoing(label);
    setUndo(null);
    const name = (id: string) => {
      const x = ws.strategy?.pillars.find((q) => q.id === id);
      return x ? `${x.name}: ${x.description}` : "";
    };
    const res = await run({
      task: "content",
      brand: aiBrand(ws.brand),
      posts: jobs.map(({ p, parts }) => ({
        format: p.format,
        pillar: name(p.pillarId).slice(0, 400),
        hook: p.hook,
        angle: p.angle.slice(0, 400),
        parts,
        keep: join(p, partsFor(p.format).filter((x) => !parts.includes(x))),
        replace: join(p, parts),
      })),
    });
    setDoing(null);
    if (res) setUndo(actions.applyWriting(ws.id, Object.fromEntries(jobs.map((j, i) => [j.p.id, res.posts[i] as Writing])), part));
  }

  return {
    rewrite,
    busy,
    doing,
    error,
    clear,
    undo: undo && ws ? () => { actions.restorePosts(ws.id, undo); setUndo(null); } : null,
  };
}
