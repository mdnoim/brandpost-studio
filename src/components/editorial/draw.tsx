"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { drawRequest, sampleFor, slidesFor, toArt, toDraw } from "@/lib/draw";
import { slideJpg } from "@/lib/export-media";
import { brandFor } from "@/lib/slides";
import { actions } from "@/lib/store";
import type { PlanPost, Workspace } from "@/lib/types";
import { useAi, useAllowance } from "@/lib/use-ai";
import { AiNotice, Button } from "../ui";

const base64 = (b: Blob) =>
  new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1]);
    r.onerror = no;
    r.readAsDataURL(b);
  });

/** Has Claude draw one post's design after the sample it follows. */
export function DrawPost({ ws, post }: { ws: Workspace; post: PlanPost }) {
  const ai = useAi();
  const aiOn = useAllowance()?.aiOn ?? false;
  const [change, setChange] = useState("");
  const id = useId();
  const sample = sampleFor(ws, post);
  if (!aiOn) return null;

  async function draw(again: boolean) {
    // Their own photo is left out of what Claude sees.
    const now = again ? await slideJpg({ ...brandFor(ws, post), photo: null, headshot: null }, slidesFor(post), 0).then(base64).catch(() => null) : null;
    const made = await ai.run(drawRequest(ws, post, now ? { words: change.trim(), now } : null));
    if (!made) return;
    actions.setPostArt(ws.id, post.id, await toArt(made, ws, post));
    setChange("");
  }

  return (
    <section aria-label="Drawn by Claude" className="rounded-card border border-hair p-4 sm:p-5">
      <div className="flex gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- a data URL from the user’s own browser */}
        {sample && <img src={sample} alt="The sample this post follows" className="aspect-4/5 w-[76px] shrink-0 self-start rounded-[8px] border border-hair object-cover" />}
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{post.art ? "Claude drew this one" : "Let Claude draw it"}</h3>
          <p className="mt-0.5 text-sm text-quiet">
            {!sample ? <>Add a sample first, on the <Link href="/brand" className="font-medium text-black underline underline-offset-4">Brand page</Link>.</> : post.art ? "Change the words any time and the design follows." : "A full design in the style of your sample, made for this post."}
          </p>
          {sample && !post.art && <Button className="mt-3" disabled={ai.busy} onClick={() => draw(false)}>{ai.busy ? "Drawing…" : "Draw this design"}</Button>}
        </div>
      </div>
      {sample && post.art && (
        <div className="mt-4">
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium">What should change?</label>
          <textarea id={id} rows={2} maxLength={600} value={change} placeholder="Make the phone bigger, darker background" onChange={(e) => setChange(e.target.value)} className="field field-sizing-content resize-none" />
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button disabled={ai.busy} onClick={() => draw(true)}>{ai.busy ? "Drawing…" : change.trim() ? "Change it" : "Bring it closer to the sample"}</Button>
            <button type="button" disabled={ai.busy} onClick={() => actions.setPostArt(ws.id, post.id, null)} className="text-sm font-medium underline underline-offset-4">Use the simple design</button>
          </div>
        </div>
      )}
      <p role="status" className="text-sm text-quiet">{ai.busy && <span className="mt-3 block">This takes a minute or two. Keep this page open.</span>}</p>
      <AiNotice error={ai.error} className="mt-3" />
    </section>
  );
}

/** Draws every image and carousel post that has no drawing yet, two at a time. */
export function DrawMonth({ ws }: { ws: Workspace }) {
  const one = useAi();
  const two = useAi();
  const aiOn = useAllowance()?.aiOn ?? false;
  const [job, setJob] = useState<{ done: number; all: number } | null>(null);
  const stop = useRef(false);
  const [stopping, setStopping] = useState(false);
  const left = toDraw(ws);
  if (!aiOn || !ws.brand.reference || (!left.length && !job)) return null;

  async function start() {
    const queue = [...left];
    stop.current = false;
    setStopping(false);
    setJob({ done: 0, all: queue.length });
    const work = async (ai: typeof one) => {
      for (let p = queue.shift(); p && !stop.current; p = queue.shift()) {
        const made = await ai.run(drawRequest(ws, p, null));
        // A limit or a refusal would only repeat, so the rest waits for the person.
        if (!made) { stop.current = true; return; }
        actions.setPostArt(ws.id, p.id, await toArt(made, ws, p));
        setJob((j) => j && { ...j, done: j.done + 1 });
      }
    };
    await Promise.all([work(one), work(two)]);
    setJob(null);
  }

  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-card border border-hair bg-white p-4 text-black sm:px-6">
      <div className="min-w-[220px] flex-1">
        <p className="font-semibold">{job ? `Drawing your month: ${job.done} of ${job.all} done` : `Have Claude draw ${left.length === 1 ? "the design that’s left" : `all ${left.length} designs`} after your samples`}</p>
        <p role="status" className="text-sm text-quiet">{job ? "Finished ones are saved as they come. Keep this page open." : "About a minute or two each, on your Claude usage. You can stop any time."}</p>
        <AiNotice error={one.error ?? two.error} className="mt-2" />
      </div>
      {job ? <Button variant="secondary" disabled={stopping} onClick={() => { stop.current = true; setStopping(true); }}>Stop after these</Button> : <Button onClick={start}>Draw my month</Button>}
    </div>
  );
}
