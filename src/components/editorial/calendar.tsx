"use client";

import Link from "next/link";
import { useState } from "react";
import { addDays, dayMonth, dayNumber, longDate, monthShort, todayIso, weekdayIndex } from "@/lib/dates";
import { FORMAT_LABEL, WEEKDAYS } from "@/lib/options";
import { PLAN_DAYS, WEEK_NAMES as ORDER, openParts, weeksOf } from "@/lib/plan";
import { hookProblems } from "@/lib/rules";
import { FORMATS, type Plan, type PlanPost, type Workspace } from "@/lib/types";
import { curly } from "@/lib/typography";
import { useRewrite } from "@/lib/use-rewrite";
import { useWorkspace } from "@/lib/use-workspace";
import { DrawMonth } from "./draw";
import { visualOf } from "@/lib/prompt";
import { Confirm } from "../ui";
import { PostVisual } from "./feed-post";
import { Arrow, FormatTag } from "./kit";
import { WriteStatus } from "./rewrite";
import { roundButton } from "./round-button";

const title = "display text-stage-title text-[clamp(48px,5.6vw,80px)]";

export function CalendarView() {
  const ws = useWorkspace();
  if (!ws) return null;
  if (ws.plan) return <Month ws={ws} plan={ws.plan} />;
  return (
    <div className="stage flex min-h-[80dvh] flex-col justify-center px-5 lg:px-[8vw]">
      <h1 className={title}><span className="text-[0.62em]">Your 30-day</span><br /><span className="accent-serif">plan</span> starts here</h1>
      <Link href="/strategy" className="mt-9 inline-flex items-center gap-4 self-start rounded-full text-[18px] font-semibold"><span className={`${roundButton} size-16`}><Arrow /></span>Set your strategy first</Link>
    </div>
  );
}

function Month({ ws, plan }: { ws: Workspace; plan: Plan }) {
  const [pillar, setPillar] = useState<string | null>(null);
  const [asking, setAsking] = useState<number | null>(null);
  const [statusWeek, setLastWeek] = useState<number | null>(null);
  const ai = useRewrite(ws);
  const rewriteWeek = (n: number, posts: PlanPost[]) => { setLastWeek(n); void ai.rewrite(`week-${n}`, posts); };
  const pillars = ws.strategy?.pillars ?? [];
  const last = addDays(plan.startDate, PLAN_DAYS - 1);
  const today = todayIso();
  const byDate = new Map(plan.posts.map((p) => [p.date, p]));
  const weeks = weeksOf(plan.startDate);
  // Days without posts take less room, so hooks get more.
  const busy = WEEKDAYS.map((_, i) => plan.posts.some((p) => weekdayIndex(p.date) === i));
  const columns = busy.map((b) => (b ? "minmax(0,1fr)" : "56px")).join(" ");
  const visuals = plan.posts.filter((p) => visualOf(ws.brand, p) === "design").slice(0, 3);

  const inWeek = (n: number) => weeks[n].flatMap((d) => byDate.get(d) ?? []);
  const weekButton = (n: number) => {
    const posts = inWeek(n);
    const fresh = posts.every((p) => !p.content);
    if (!posts.length) return null;
    return (
      <button type="button" disabled={ai.busy || !posts.some((p) => openParts(p).length)} onClick={() => (fresh ? rewriteWeek(n, posts) : setAsking(n))} aria-label={`${fresh ? "Write" : "Rewrite"} week ${ORDER[n]}`} className="inline-flex h-9 shrink-0 items-center rounded-full border border-hair bg-white px-4 text-sm font-medium hover:border-black disabled:opacity-40">
        {ai.doing === `week-${n}` ? "Writing…" : fresh ? "Write this week" : "Rewrite this week"}
      </button>
    );
  };
  const weekStatus = (n: number) => (statusWeek === n ? <WriteStatus ai={ai} className="px-4 pb-3 empty:hidden" /> : null);
  const asked = asking === null ? [] : inWeek(asking);
  const touched = asked.filter((p) => p.edited.length).length;

  const card = (p: PlanPost, wide = false) => {
    const faded = pillar !== null && p.pillarId !== pillar;
    const name = pillars.find((x) => x.id === p.pillarId)?.name ?? "No pillar";
    const notes = [p.edited.length > 0 && "Edited by you", p.hook && hookProblems(p.hook, ws.brand).length > 0 && "Check hook"].filter(Boolean).join(". ");
    return (
      <Link
        href={`/calendar/${p.id}`}
        aria-label={`${longDate(p.date)}. ${FORMAT_LABEL[p.format]}, ${name}. ${p.hook || "No hook yet"}${notes ? `. ${notes}` : ""}`}
        className={`flex flex-1 flex-col rounded-card border bg-white p-3 transition-[border-color,box-shadow] duration-200 hover:border-brand hover:shadow-panel focus-visible:outline-black ${faded ? "border-transparent text-quiet" : p.date === today ? "border-brand ring-1 ring-brand" : "border-hair"} ${wide ? "p-4" : ""}`}
      >
        <FormatTag format={p.format} className={`self-start ${faded ? "!bg-transparent !px-0 !text-quiet" : ""}`} />
        <span className={`mt-2.5 block font-display leading-[1.2] tracking-[-0.008em] ${wide ? "text-[20px]" : "text-[16px]"} ${faded ? "" : "font-semibold"}`}>{p.hook ? curly(p.hook) : "Add a hook"}</span>
        <span className="mt-auto flex items-end justify-between gap-3 pt-3">
          <span className="text-[13px] leading-snug text-quiet">{name}{notes && <span className="block font-medium text-black">{notes}</span>}</span>
          {!faded && visualOf(ws.brand, p) === "design" && <span aria-hidden className={`shrink-0 overflow-hidden rounded-[4px] shadow-[0_1px_4px_rgb(0_0_0/0.25)] ${wide ? "w-14" : "w-10"}`}><PostVisual ws={ws} post={p} /></span>}
        </span>
      </Link>
    );
  };

  return (
    <>
      <section className="stage overflow-hidden">
        <div className="relative mx-auto max-w-[1440px] px-5 pb-28 pt-[104px] lg:px-10 lg:pb-36 lg:pt-[136px]">
          <h1 className={title}>
            <span className="text-[0.84em]">Your 30-day</span> <span className="accent-serif !text-[1.5em]">plan</span>
          </h1>
          <p className="mt-6 text-[17px] text-stage-text">
            <span className="font-semibold">{dayMonth(plan.startDate)} to {dayMonth(last)}.</span> {plan.posts.length} posts: {FORMATS.map((f) => `${plan.posts.filter((p) => p.format === f).length} ${FORMAT_LABEL[f].replace(" post", "").toLowerCase()}`).join(", ")}.
          </p>
          <div role="group" aria-label="Highlight a pillar" className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 py-1 lg:mx-0 lg:max-w-[760px] lg:flex-wrap lg:px-0">
            {pillars.map((p) => (
              <button key={p.id} type="button" aria-pressed={pillar === p.id} onClick={() => setPillar(pillar === p.id ? null : p.id)} className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-medium focus-visible:outline-black ${pillar === p.id ? "border-black bg-black text-white" : "border-hair bg-white text-black hover:border-black"}`}>
                {p.name}<span className={pillar === p.id ? "" : "text-quiet"}>{plan.posts.filter((x) => x.pillarId === p.id).length}</span>
              </button>
            ))}
          </div>
          <div aria-hidden className="pointer-events-none absolute right-10 top-[120px] hidden h-full w-[470px] xl:block">
            {visuals.map((p, i) => (
              <div key={p.id} className="absolute w-[228px] shadow-paper" style={{ left: i * 122, top: [46, 0, 62][i], rotate: `${[-8, 2, 9][i]}deg`, zIndex: [1, 3, 2][i] }}><PostVisual ws={ws} post={p} /></div>
            ))}
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-16 max-w-[1440px] px-5 lg:-mt-20 lg:px-10">
        <DrawMonth ws={ws} />
        <div className="hidden overflow-hidden rounded-panel border border-hair bg-white shadow-panel min-[1080px]:block">
          <div aria-hidden className="grid border-b border-hair text-[13px] font-medium text-quiet" style={{ gridTemplateColumns: columns }}>
            {WEEKDAYS.map((d, i) => <div key={d} className={`py-3.5 ${busy[i] ? "px-4" : "text-center"}`}>{busy[i] ? d : d.slice(0, 3)}</div>)}
          </div>
          {weeks.map((w, n) => (
            <div key={w[0]} className={n ? "border-t border-hair" : ""}>
              <div className="flex items-center justify-between px-4 pb-1 pt-3"><h2 className="text-[20px] leading-none">Week <span className="font-serif text-[1.2em] font-normal italic">{ORDER[n]}</span></h2>{weekButton(n)}</div>
              {weekStatus(n)}
              <div className="grid" style={{ gridTemplateColumns: columns }}>
              {w.map((d, i) => {
                const p = byDate.get(d);
                const inside = d >= plan.startDate && d <= last;
                return (
                  <div key={d} className={`flex min-h-[212px] flex-col p-2 ${i ? "border-l border-hair" : ""}`}>
                    <div className={`flex h-9 items-center ${busy[i] ? "px-2" : "justify-center"}`}>{inside && <DateMark iso={d} today={today} start={plan.startDate} short={!busy[i]} quiet={!p} />}</div>
                    {p && card(p)}
                  </div>
                );
              })}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-10 min-[1080px]:hidden">
          {weeks.map((w, n) => {
            const posts = w.flatMap((d) => byDate.get(d) ?? []);
            if (!posts.length) return null;
            return (
              <section key={w[0]} aria-label={`Week ${n + 1}`} className="rounded-panel border border-hair bg-white p-3 shadow-panel sm:p-4">
                <div className="flex items-center justify-between gap-2 px-2 pb-3 pt-1"><h2 className="font-display text-[26px] !font-semibold leading-none tracking-[-0.022em]">Week <span className="font-serif text-[1.2em] font-normal italic">{ORDER[n]}</span></h2>{weekButton(n)}</div>
                {weekStatus(n)}
                <ul className="space-y-3">
                  {posts.map((p) => (
                    <li key={p.id} className="flex gap-2">
                      <p className="w-12 shrink-0 pt-3 text-center text-[13px] leading-tight text-quiet">{WEEKDAYS[weekdayIndex(p.date)].slice(0, 3)}<span className={`mx-auto mt-1 grid h-9 w-9 place-items-center rounded-full font-display text-[19px] font-semibold ${p.date === today ? "bg-brand text-white" : "text-black"}`}>{dayNumber(p.date)}</span></p>
                      {card(p, true)}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
      <Confirm
        open={asking !== null}
        onClose={() => setAsking(null)}
        title={`Rewrite week ${ORDER[asking ?? 0]}?`}
        body={`${asked.length} ${asked.length === 1 ? "post gets" : "posts get"} new hooks, captions and designs. ${touched ? "Everything you edited stays as you wrote it. " : ""}It uses one AI request, and you can undo it.`}
        action="Rewrite week"
        onConfirm={() => asking !== null && rewriteWeek(asking, asked)}
      />
    </>
  );
}

function DateMark({ iso, today, start, short, quiet }: { iso: string; today: string; start: string; short: boolean; quiet: boolean }) {
  const text = `${dayNumber(iso)}${!short && (iso === start || dayNumber(iso) === "1") ? ` ${monthShort(iso)}` : ""}`;
  if (iso === today) return <span className="-ml-2 inline-flex h-7 items-center rounded-full bg-brand px-3 text-[14px] font-semibold tabular-nums text-white">{text}<span className="sr-only"> today</span></span>;
  return <span className={`text-[14px] tabular-nums ${quiet ? "text-quiet" : "font-semibold"}`}>{text}</span>;
}
