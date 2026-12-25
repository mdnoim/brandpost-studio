"use client";

import { useId, useState } from "react";
import { MOODS, SHOWS, VISUALS, buildPrompt, emptyBrief, promptRequest, visualOf } from "@/lib/prompt";
import { actions } from "@/lib/store";
import type { PlanPost, PromptBrief, VisualKind, Workspace } from "@/lib/types";
import { useAi, useAllowance } from "@/lib/use-ai";
import { AiNotice, Button } from "../ui";
import { DrawPost } from "./draw";
import { CopyButton } from "./kit";

const pill = (on: boolean) => `inline-flex min-h-11 items-center rounded-full border px-4 text-[15px] font-medium ${on ? "border-black bg-black text-white" : "border-hair bg-white text-black hover:border-black"}`;

/** Design, prompt or nothing. Used for one post, and for all of them at once. */
export function VisualPicker({ value, onChange, label }: { value: VisualKind; onChange: (v: VisualKind) => void; label: string }) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2 sm:grid-cols-3">
      {VISUALS.map(([v, title, note]) => (
        <label key={v} className={`cursor-pointer rounded-card border px-4 py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${value === v ? "border-black bg-black text-white" : "border-hair bg-white text-black hover:border-black"}`}>
          <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} className="sr-only" />
          <span className="block font-semibold leading-tight">{title}</span>
          <span className={`mt-1 block text-[13px] leading-tight ${value === v ? "text-white" : "text-quiet"}`}>{note}</span>
        </label>
      ))}
    </div>
  );
}

export function VisualChoice({ ws, post }: { ws: Workspace; post: PlanPost }) {
  const value = visualOf(ws.brand, post);
  if (post.format === "text") return null;
  return (
    <section aria-label="What goes with this post">
      <h2 className="mb-3 font-display text-[24px] !font-semibold leading-none tracking-[-0.022em]">With the words</h2>
      <VisualPicker label="What goes with this post" value={value} onChange={(visual) => actions.setPostVisual(ws.id, post.id, { visual })} />
      {value === "design" && post.format !== "video" && <div className="mt-6"><DrawPost ws={ws} post={post} /></div>}
      {value === "prompt" && <PromptMaker key={post.id} ws={ws} post={post} />}
    </section>
  );
}

/** People who know what they want write it down. Everyone else is asked three short questions. */
function PromptMaker({ ws, post }: { ws: Workspace; post: PlanPost }) {
  const [brief, setBrief] = useState<PromptBrief>(post.brief ?? emptyBrief);
  const [asking, setAsking] = useState(false);
  const ai = useAi();
  const aiOn = useAllowance()?.aiOn ?? false;
  const id = useId();
  const set = (x: Partial<PromptBrief>) => setBrief((b) => ({ ...b, ...x }));

  async function make() {
    if (!brief.idea.trim() && !asking) return setAsking(true);
    // Their own words come first. Earlier answers would only get in the way.
    const used = brief.idea.trim() ? { ...emptyBrief, idea: brief.idea } : brief;
    const draft = buildPrompt(ws, post, used);
    // Saved first, so there is a prompt even if Claude can't be reached.
    actions.setPostVisual(ws.id, post.id, { brief: used, prompt: draft });
    setAsking(false);
    if (!aiOn) return;
    const better = await ai.run(promptRequest(post, draft, brief.idea));
    if (better) actions.setPostVisual(ws.id, post.id, { prompt: better.prompt });
  }

  if (post.prompt != null)
    return (
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor={`${id}p`} className="font-semibold">Your prompt</label>
          <CopyButton text={post.prompt} what="prompt" />
        </div>
        <textarea id={`${id}p`} rows={8} maxLength={5000} value={post.prompt} onChange={(e) => actions.setPostVisual(ws.id, post.id, { prompt: e.target.value })} className="field field-sizing-content resize-none leading-[1.5]" />
        <p role="status" className="mt-2 text-sm text-quiet">{ai.busy ? "Claude is fitting it to your post…" : "Paste it into the image or video tool you use. Check the spelling in what comes back."}</p>
        <AiNotice error={ai.error} className="mt-3" />
        <button type="button" disabled={ai.busy} onClick={() => actions.setPostVisual(ws.id, post.id, { prompt: null })} className="mt-2 text-sm font-medium underline underline-offset-4">Make another</button>
      </div>
    );

  return (
    <div className="mt-4 rounded-card border border-hair p-4 sm:p-5">
      <label htmlFor={`${id}i`} className="font-semibold">What do you have in mind?</label>
      <p id={`${id}h`} className="mb-2 text-sm text-quiet">Say it in your own words, or leave it empty and we’ll ask you.</p>
      <textarea id={`${id}i`} aria-describedby={`${id}h`} rows={2} maxLength={600} value={brief.idea} placeholder="My desk at 7am, coffee, one open notebook" onChange={(e) => set({ idea: e.target.value })} className="field field-sizing-content resize-none" />
      {asking && !brief.idea.trim() && (
        <div className="mt-5 space-y-5">
          <Ask title="What should it show?" options={SHOWS} value={brief.show} onPick={(show) => set({ show })} />
          <Ask title="How should it feel?" options={MOODS} value={brief.mood} onPick={(mood) => set({ mood })} />
          <Ask title="Any words on it?" options={["Yes, from the post", "No words"]} value={brief.words == null ? "" : brief.words ? "Yes, from the post" : "No words"} onPick={(x) => set({ words: x === "Yes, from the post" })} />
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button disabled={ai.busy} onClick={make}>Make the prompt</Button>
        {asking && !brief.idea.trim() && <p className="text-sm text-quiet">Skip any you’re not sure about.</p>}
      </div>
    </div>
  );
}

function Ask({ title, options, value, onPick }: { title: string; options: readonly string[]; value: string; onPick: (x: string) => void }) {
  return (
    <div role="group" aria-label={title}>
      <p className="mb-2 font-semibold">{title}</p>
      <div className="flex flex-wrap gap-2">{options.map((o) => <button key={o} type="button" aria-pressed={value === o} onClick={() => onPick(o)} className={pill(value === o)}>{o}</button>)}</div>
    </div>
  );
}
