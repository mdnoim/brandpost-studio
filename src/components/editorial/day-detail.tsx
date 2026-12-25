"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { addDays, dayMonth, longDate, weekdayIndex } from "@/lib/dates";
import { FORMAT_LABEL, WEEKDAYS } from "@/lib/options";
import { PLAN_DAYS } from "@/lib/plan";
import { MAX_HOOK_WORDS, countTags, countWords, hasPlaceholder, hookProblems, textProblems } from "@/lib/rules";
import { actions, contentOf } from "@/lib/store";
import { FORMATS, type Format, type PostContent } from "@/lib/types";
import { useRewrite } from "@/lib/use-rewrite";
import { visualOf } from "@/lib/prompt";
import { useWorkspace } from "@/lib/use-workspace";
import { fullPost } from "@/lib/export-plan";
import { buttonClass } from "../button-class";
import { FeedPost, PostVisual, SwipeSlides } from "./feed-post";
import { Arrow, Chip, CopyButton, FormatTag } from "./kit";
import { VisualChoice } from "./visual-choice";
import { RewritePart, WriteBar } from "./rewrite";

const input = "w-full rounded-card border border-hair bg-white px-4 py-3 text-[16px] leading-[1.55] placeholder:text-quiet hover:border-quiet focus-visible:border-black focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-black";
const EDITOR = { image: "Edit design", carousel: "Edit slides", video: "Edit video" } as const;

export function DayDetail({ id }: { id: string }) {
  const ws = useWorkspace();
  const router = useRouter();
  const ai = useRewrite(ws);
  if (!ws) return null;
  const plan = ws.plan;
  const i = plan?.posts.findIndex((p) => p.id === id) ?? -1;
  if (!plan || i < 0)
    return (
      <div className="stage flex min-h-[80dvh] flex-col justify-center px-5 lg:px-[8vw]">
        <h1 className="display text-stage-title text-[clamp(44px,5.6vw,80px)]">That post isn’t in your <span className="accent-serif">plan</span></h1>
        <Link href="/calendar" className="mt-8 font-semibold underline underline-offset-4">Back to the calendar</Link>
      </div>
    );

  const post = plan.posts[i];
  const c = contentOf(post);
  const hooks = c.hooks.length ? c.hooks : [post.hook];
  const chosen = Math.max(0, hooks.indexOf(post.hook));
  const edit = (x: Parameters<typeof actions.editPost>[2]) => actions.editPost(ws.id, post.id, x);
  const write = (x: Partial<Omit<PostContent, "hooks">>) => actions.editContent(ws.id, post.id, x);
  const body = [c.caption, c.cta, c.hashtags].filter((x) => x.trim()).join("\n\n");
  const full = fullPost(post);
  const problems = post.hook ? hookProblems(post.hook, ws.brand) : [];
  const taken = new Set(plan.posts.map((p) => p.date));
  const free = Array.from({ length: PLAN_DAYS }, (_, n) => addDays(plan.startDate, n)).filter((d) => d === post.date || !taken.has(d));
  const go = (n: number, label: string) => (
    <button type="button" aria-label={label} disabled={!plan.posts[n]} onClick={() => router.push(`/calendar/${plan.posts[n].id}`)} className="grid size-11 place-items-center rounded-full border border-hair bg-white hover:border-black focus-visible:outline-black disabled:opacity-40"><Arrow back={n < i} className="size-5" /></button>
  );
  const designed = visualOf(ws.brand, post) === "design";
  const visual = <PostVisual ws={ws} post={post} />;

  return (
    <div className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-x-14 px-5 pt-[84px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:px-10 lg:pt-[104px] xl:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      <div className="lg:order-2 lg:pt-4">
        <div className="flex items-center justify-between">
          <Link href="/calendar" className="inline-flex items-center gap-2 text-[15px] font-medium hover:underline"><Arrow back className="size-4 text-brand" />Calendar</Link>
          <div className="flex gap-2">{go(i - 1, "Previous post")}{go(i + 1, "Next post")}</div>
        </div>
        <h1 className="display mt-7 text-[clamp(40px,4.7vw,68px)]">{WEEKDAYS[weekdayIndex(post.date)]}<br /><span className="accent-serif">{dayMonth(post.date).replace(/(\w+)$/, (m) => longDate(post.date).split(" ").pop() ?? m)}</span></h1>
        <WriteBar ai={ai} post={post} />
      </div>

      <aside aria-label="Feed preview" className="mt-8 lg:order-1 lg:row-span-2 lg:mt-0">
        <div className="stage no-scrollbar flex flex-col items-center overflow-y-auto rounded-panel border border-hair px-4 py-10 sm:px-10 lg:sticky lg:top-6 lg:h-[calc(100dvh-48px)] lg:min-h-[620px] lg:py-8">
          <div className="mb-5 flex w-full max-w-[400px] items-center justify-between lg:mt-auto"><Chip className="max-[359px]:hidden">In the feed</Chip>{designed && post.format === "carousel" && <Chip tone="black">Swipe right <Arrow className="size-3.5" /> See more</Chip>}</div>
          <div className="relative w-full max-w-[400px]">
            <FeedPost
              key={post.id}
              brand={ws.brand}
              hook={post.hook || "Your hook goes here"}
              body={body}
              className="rounded-card shadow-paper"
              visual={designed && post.format === "carousel" ? <SwipeSlides ws={ws} post={post} /> : visual}
            />
          </div>
          {designed && post.format !== "text" && <Link href={`/calendar/${post.id}/edit`} className={buttonClass("yellow", "mt-6")}>{EDITOR[post.format]}<Arrow className="size-5" /></Link>}
          <span className="lg:mb-auto" />
        </div>
      </aside>

      <div className="space-y-11 pt-10 lg:order-3">
        <section aria-labelledby="hooks">
          <Head id="hooks" title="Hook" action={<><RewritePart ai={ai} post={post} part="hook" /><CopyButton text={post.hook} what="hook" /></>} />
          <div role="radiogroup" aria-labelledby="hooks" className="space-y-2">
            {hooks.map((h, n) => {
              const on = n === chosen;
              return (
                <div key={n} className={`flex items-start gap-3 rounded-card border bg-white py-3.5 pl-4 pr-4 ${on ? "border-brand ring-1 ring-brand shadow-panel" : "border-hair hover:border-quiet"}`}>
                  <input type="radio" name="hook" aria-label={`Hook option ${n + 1}: ${h}`} checked={on} onChange={() => edit({ hook: h })} className="mt-[7px] size-4 shrink-0 accent-brand" />
                  {on ? (
                    <textarea aria-label="Chosen hook" rows={1} maxLength={280} value={post.hook} placeholder="The first line people see" onChange={(e) => { const hook = e.target.value.replace(/\n/g, " "); edit({ hook }); }} className="field-sizing-content w-full resize-none bg-transparent font-display !text-[21px] font-semibold leading-[1.25] tracking-[-0.012em] outline-none" />
                  ) : (
                    <button type="button" tabIndex={-1} onClick={() => edit({ hook: h })} className="flex-1 text-left font-display text-[21px] leading-[1.25] tracking-[-0.012em] text-quiet hover:text-black">{h}</button>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-2.5 text-sm text-quiet">{countWords(post.hook)} of {MAX_HOOK_WORDS} words</p>
          {problems.length > 0 && <ul role="status" className="mt-1.5 space-y-1 text-sm font-medium">{problems.map((x) => <li key={x}>{x}</li>)}</ul>}
        </section>

        <Text title="Caption" tools={<RewritePart ai={ai} post={post} part="caption" />} value={c.caption} notes={textProblems(c.caption, ws.brand)} rows={8} placeholder="No caption yet. Write yours here." onChange={(caption) => write({ caption })} />
        <Text title="Call to action" tools={<RewritePart ai={ai} post={post} part="cta" />} value={c.cta} placeholder="One question or next step" onChange={(cta) => write({ cta })} />
        <Text title="Hashtags" tools={<RewritePart ai={ai} post={post} part="hashtags" />} value={c.hashtags} notes={c.hashtags && (countTags(c.hashtags) < 3 || countTags(c.hashtags) > 5) ? ["Three to five works best."] : []} placeholder="#three #to #five" onChange={(hashtags) => write({ hashtags })} />
        <Text title="First comment" tools={<RewritePart ai={ai} post={post} part="firstComment" />} value={c.firstComment} placeholder="A useful extra, posted straight after" onChange={(firstComment) => write({ firstComment })} />

        <VisualChoice ws={ws} post={post} />

        <section aria-labelledby="plan">
          <Head id="plan" title="In the plan" action={<FormatTag format={post.format} />} />
          <div className="space-y-4">
            <Labelled label="What the post says">{(p) => <textarea {...p} rows={2} maxLength={400} value={post.angle} onChange={(e) => edit({ angle: e.target.value })} className={`${input} field-sizing-content resize-none`} />}</Labelled>
            <div className="grid gap-4 sm:grid-cols-2 sm:[&>:last-child]:col-span-2">
              <Labelled label="Format">{(p) => <select {...p} value={post.format} onChange={(e) => edit({ format: e.target.value as Format })} className={input}>{FORMATS.map((f) => <option key={f} value={f}>{FORMAT_LABEL[f]}</option>)}</select>}</Labelled>
              <Labelled label="Pillar">{(p) => <select {...p} value={post.pillarId} onChange={(e) => edit({ pillarId: e.target.value })} className={input}>{ws.strategy?.pillars.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}</Labelled>
              <Labelled label="Day">{(p) => <select {...p} value={post.date} onChange={(e) => edit({ date: e.target.value })} className={input}>{free.map((d) => <option key={d} value={d}>{longDate(d)}</option>)}</select>}</Labelled>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-hair pt-7">
          <CopyButton solid text={full} label="Copy whole post" what="with hook, caption and hashtags" />
          <p className="max-w-[32ch] text-sm text-quiet">Changes save as you type. A new plan never overwrites a post you’ve edited.</p>
        </div>
      </div>
    </div>
  );
}

function Head({ id, title, action }: { id: string; title: string; action: React.ReactNode }) {
  return <div className="mb-3 flex items-center justify-between"><h2 id={id} className="font-display text-[24px] !font-semibold leading-none tracking-[-0.022em]">{title}</h2><div className="flex shrink-0 gap-2">{action}</div></div>;
}
function Text({ title, value, rows = 1, placeholder, tools, notes = [], onChange }: { title: string; value: string; rows?: number; placeholder: string; tools: React.ReactNode; notes?: string[]; onChange: (v: string) => void }) {
  const id = useId();
  const all = [...(hasPlaceholder(value) ? ["Swap the part in [brackets] for your own before you post."] : []), ...notes];
  return (
    <section>
      <Head id={id} title={title} action={<>{tools}<CopyButton text={value} what={title.toLowerCase()} /></>} />
      <textarea aria-labelledby={id} rows={rows} maxLength={3000} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${input} field-sizing-content resize-none`} />
      {all.length > 0 && <ul role="status" className="mt-2 space-y-1 text-sm font-medium">{all.map((x) => <li key={x}>{x}</li>)}</ul>}
    </section>
  );
}
function Labelled({ label, children }: { label: string; children: (p: { id: string }) => React.ReactNode }) {
  const id = useId();
  return <div><label htmlFor={id} className="mb-1.5 block text-sm font-medium text-quiet">{label}</label>{children({ id })}</div>;
}
