"use client";

import { useState } from "react";
import { openParts, partsFor } from "@/lib/plan";
import { contentOf } from "@/lib/store";
import type { Part, PlanPost } from "@/lib/types";
import type { useRewrite } from "@/lib/use-rewrite";
import { AiNotice, Button, Confirm } from "../ui";

type Ai = ReturnType<typeof useRewrite>;

const NAME: Record<Part, string> = { hook: "hook", caption: "caption", cta: "call to action", hashtags: "hashtags", firstComment: "first comment", design: "design", slides: "slides", script: "script" };
const list = (x: string[]) => (x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} and ${x[x.length - 1]}`);

/** Small button beside a heading. Asks first when it would replace something the user wrote. */
export function RewritePart({ ai, post, part }: { ai: Ai; post: PlanPost; part: Part }) {
  const [ask, setAsk] = useState(false);
  const c = contentOf(post);
  const has = part === "hook" ? Boolean(post.hook) : Boolean(c[part]);
  const go = () => ai.rewrite(part, [post], part);
  return (
    <>
      <button type="button" disabled={ai.busy} aria-label={`${has ? "Rewrite" : "Write"} the ${NAME[part]}`} onClick={() => (has && post.edited.includes(part) ? setAsk(true) : go())} className="inline-flex h-9 shrink-0 items-center rounded-full border border-hair bg-white px-4 text-sm font-medium hover:border-black disabled:opacity-40">
        {ai.doing === part ? "Writing…" : has ? "Rewrite" : "Write"}
      </button>
      <Confirm open={ask} onClose={() => setAsk(false)} title={`Replace your ${NAME[part]}?`} body="You edited this yourself. A new version will take its place, and you can undo it." action="Replace it" onConfirm={go} />
    </>
  );
}

/** Undo and errors, shown wherever a rewrite was started. */
export function WriteStatus({ ai, className = "" }: { ai: Ai; className?: string }) {
  return (
    <div className={className}>
      <p role="status" className="text-sm font-medium empty:hidden">
        {ai.busy ? "Writing in your voice. This can take a minute." : ai.undo ? <>Written and saved. <button type="button" onClick={ai.undo} className="underline underline-offset-4 hover:decoration-2">Undo</button></> : null}
      </p>
      <AiNotice error={ai.error} className="mt-3" />
    </div>
  );
}

export function WriteBar({ ai, post }: { ai: Ai; post: PlanPost }) {
  const open = openParts(post);
  const kept = partsFor(post.format).filter((x) => !open.includes(x)).map((x) => NAME[x]);
  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button disabled={ai.busy || !open.length} onClick={() => ai.rewrite("day", [post])}>{ai.doing === "day" ? "Writing…" : post.content ? "Rewrite this day" : "Write this post"}</Button>
        <p className="max-w-[34ch] text-sm text-quiet">{!open.length ? "You’ve edited every part, so there’s nothing to rewrite." : kept.length ? `Your ${list(kept)} will stay as you wrote ${kept.length > 1 ? "them" : "it"}.` : "Writes every part again. You can undo it."}</p>
      </div>
      <WriteStatus ai={ai} className="mt-3" />
    </div>
  );
}
