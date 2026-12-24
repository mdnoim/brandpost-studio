"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addDays, dayMonth, nextMonday, todayIso } from "@/lib/dates";
import { DEFAULT_RHYTHM, FORMAT_LABEL, ROLE_LABEL, STARTER_PILLARS, WEEKDAYS } from "@/lib/options";
import { PLAN_DAYS, assemblePlan, buildSlots, openSlots, reuseHooks } from "@/lib/plan";
import { actions } from "@/lib/store";
import { FORMATS, type PillarIdea, type Workspace } from "@/lib/types";
import { aiBrand, useAi } from "@/lib/use-ai";
import { useWorkspace } from "@/lib/use-workspace";
import { Hero, Page, heroTitle } from "./editorial/hero";
import { AiNotice, Button, Dialog, FormatMark } from "./ui";

export function StrategyView() {
  const ws = useWorkspace();
  if (!ws) return null;
  return ws.strategy ? <Editor ws={ws} strategy={ws.strategy} /> : <FirstPillars ws={ws} />;
}

function FirstPillars({ ws }: { ws: Workspace }) {
  const { run, busy, error } = useAi();
  const role = ws.brand.role ?? "other";

  function begin(pillars: PillarIdea[], alternatives: PillarIdea[], reason: string) {
    actions.setStrategy(ws.id, {
      pillars: pillars.map((p, i) => ({ ...p, id: `p${i + 1}` })),
      alternatives,
      reason,
      rhythm: [...DEFAULT_RHYTHM[role]],
      startDate: nextMonday(),
    });
  }
  async function suggest() {
    const r = await run({ task: "strategy", brand: aiBrand(ws.brand) });
    if (r) begin(r.pillars, r.alternatives, r.reason);
  }

  return (
    <div className="stage flex min-h-[86dvh] flex-col justify-center px-5 py-28 text-stage-text lg:px-[8vw]">
      <h1 className={heroTitle}><span className="text-[0.72em]">What do you want to be</span><br /><span className="accent-serif !text-[1.4em]">known for?</span></h1>
      <p className="mt-7 max-w-[50ch] text-[17px]">Start with four pillars. Every post in your plan will belong to one of them, and you can rewrite any of them next.</p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Button variant="yellow" onClick={suggest} disabled={busy}>{busy ? "Reading your brand setup" : "Suggest four for me"}</Button>
        <Button variant="secondary" disabled={busy} onClick={() => begin(STARTER_PILLARS[role].slice(0, 4), STARTER_PILLARS[role].slice(4), "")}>
          Use common ones{role === "other" ? "" : ` for a ${ROLE_LABEL[role].toLowerCase()}`}
        </Button>
      </div>
      <p role="status" className="mt-4 empty:hidden">{busy ? "This can take up to a minute." : ""}</p>
      <AiNotice error={error} className="mt-6 max-w-[560px]" />
    </div>
  );
}

function Editor({ ws, strategy: s }: { ws: Workspace; strategy: NonNullable<Workspace["strategy"]> }) {
  const router = useRouter();
  const more = useAi();
  const plan = useAi();
  const [asking, setAsking] = useState(false);
  const change = (c: Parameters<typeof actions.changeStrategy>[1]) => actions.changeStrategy(ws.id, c);

  const slots = buildSlots(s.startDate, s.rhythm, s.pillars);
  const { kept, open } = openSlots(slots, ws.plan, s.startDate);
  const perWeek = s.rhythm.filter(Boolean).length;
  const unnamed = s.pillars.some((p) => !p.name.trim());
  const blocked = !slots.length || unnamed || plan.busy;
  const last = addDays(s.startDate, PLAN_DAYS - 1);
  const lost = (ws.plan?.posts.filter((p) => p.edited.length).length ?? 0) - kept.length;

  async function suggestMore() {
    const r = await more.run({ task: "strategy", brand: aiBrand(ws.brand) });
    if (!r) return;
    const have = new Set(s.pillars.map((p) => p.name.toLowerCase()));
    change({ alternatives: [...r.pillars, ...r.alternatives].filter((p) => !have.has(p.name.toLowerCase())) });
  }
  function swapIn(index: number, pillarId: string) {
    const out = s.pillars.find((p) => p.id === pillarId);
    if (!out) return;
    change({
      pillars: s.pillars.map((p) => (p.id === pillarId ? { ...s.alternatives[index], id: p.id } : p)),
      alternatives: s.alternatives.map((a, i) => (i === index ? { name: out.name, description: out.description } : a)),
    });
  }
  async function write() {
    setAsking(false);
    if (open.length) {
      const r = await plan.run({ task: "plan", brand: aiBrand(ws.brand), pillars: s.pillars, slots: open, keepHooks: kept.map((p) => p.hook).filter(Boolean) });
      if (!r) return;
      actions.setPlan(ws.id, assemblePlan(s.startDate, kept, open, r.ideas));
    } else actions.setPlan(ws.id, assemblePlan(s.startDate, kept, [], []));
    router.push("/calendar");
  }
  function withoutAi() {
    const r = reuseHooks(open, ws.plan?.posts ?? []);
    actions.setPlan(ws.id, assemblePlan(s.startDate, kept, r.open, r.ideas));
    router.push("/calendar");
  }

  return (
    <>
      <Hero title={<><span className="text-[0.84em]">Your posting</span> <span className="accent-serif !text-[1.5em]">strategy</span></>}>
        Four things to be known for, and a weekly rhythm. Change anything here before the plan is written.
      </Hero>
      <Page>
        <div className="grid items-start gap-x-8 gap-y-14 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-labelledby="pillars" className="flex flex-col self-stretch">
            <h2 id="pillars" className="sr-only">Content pillars</h2>
            <ol className="grid flex-1 gap-4 sm:auto-rows-fr sm:grid-cols-2">
              {s.pillars.map((p, i) => {
                const set = (c: Partial<PillarIdea>) => change({ pillars: s.pillars.map((x) => (x.id === p.id ? { ...x, ...c } : x)) });
                return (
                  <li key={p.id} className="panel flex flex-col p-4 pt-5 sm:min-h-[220px] sm:p-5">
                    <span className="px-2 font-serif text-[64px] italic leading-[0.8] text-brand" aria-hidden>{i + 1}</span>
                    <input aria-label={`Pillar ${i + 1} name`} aria-invalid={!p.name.trim() || undefined} maxLength={60} value={p.name} placeholder="Name this pillar" onChange={(e) => set({ name: e.target.value })} className="field mt-auto !border-transparent !px-2 !pb-0.5 !pt-4 font-display !text-[25px] font-semibold tracking-[-0.022em] hover:!border-hair aria-invalid:!border-black max-sm:!mt-2" />
                    <textarea aria-label={`Pillar ${i + 1} description`} rows={2} maxLength={280} value={p.description} onChange={(e) => set({ description: e.target.value })} className="field field-sizing-content !min-h-[62px] resize-none !border-transparent !px-2 !py-1 text-quiet hover:!border-hair focus:text-black" />
                  </li>
                );
              })}
            </ol>
            {unnamed && <p className="mt-3 font-semibold">Give every pillar a name.</p>}
          </section>

          <aside className="rounded-panel border border-hair bg-tint p-6" aria-label="Suggestions">
            {s.reason && <><h2 className="text-[22px] leading-none">Why these four</h2><p className="mt-3">{s.reason}</p></>}
            {s.alternatives.length > 0 && (
              <div className={s.reason ? "mt-7 border-t border-black/10 pt-6" : ""}>
                <h2 className="text-[22px] leading-none">Others that could fit</h2>
                <ul className="mt-4 space-y-5">
                  {s.alternatives.map((a, i) => (
                    <li key={a.name + i}>
                      <p className="font-semibold">{a.name}</p>
                      <p className="text-sm">{a.description}</p>
                      <select aria-label={`Swap in ${a.name}`} value="" onChange={(e) => swapIn(i, e.target.value)} className="mt-2 h-9 max-w-full rounded-full border border-transparent bg-white px-3 text-sm font-medium hover:border-black">
                        <option value="" disabled>Swap in for…</option>
                        {s.pillars.map((p) => <option key={p.id} value={p.id}>{p.name || "Unnamed pillar"}</option>)}
                      </select>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Button variant="dark" className="mt-6 w-full" disabled={more.busy} onClick={suggestMore}>{more.busy ? "Finding more" : "Suggest more"}</Button>
            <p className="mt-3 text-[13px]">Your four pillars won’t change until you swap one.</p>
            <AiNotice error={more.error} className="mt-3" />
          </aside>

          <section aria-labelledby="rhythm" className="lg:col-span-2">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
              <div>
                <h2 id="rhythm" className="text-[clamp(36px,3.6vw,52px)] leading-[0.9]">Weekly <span className="accent-serif">rhythm</span></h2>
                <p className="mt-4 text-quiet">Choose what goes out on each day. We suggest about five posts a week.</p>
              </div>
              <div className="w-full sm:w-[260px]">
                <label htmlFor="first-day" className="font-semibold">First day</label>
                <p id="first-day-hint" className="mb-2 text-sm text-quiet">The plan runs for {PLAN_DAYS} days, to {dayMonth(last)}.</p>
                <input id="first-day" aria-describedby="first-day-hint" type="date" className="field" min={todayIso()} value={s.startDate} onChange={(e) => e.target.value && change({ startDate: e.target.value })} />
              </div>
            </div>
            <div className="panel mt-7 overflow-hidden">
              <table className="w-full table-fixed">
                <thead>
                  <tr className="border-b border-hair text-[13px] font-medium text-quiet">
                    <th scope="col" className="w-[19%] sm:w-[24%]"><span className="sr-only">Day</span></th>
                    {FORMATS.map((f) => <th key={f} scope="col" className="py-4 text-center font-medium max-sm:text-[12px]">{FORMAT_LABEL[f].replace(" post", "")}</th>)}
                    <th scope="col" className="py-4 text-center font-medium max-sm:text-[12px]">None</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hair">
                  {WEEKDAYS.map((d, i) => (
                    <tr key={d}>
                      <th scope="row" className={`pl-4 text-left font-display text-[18px] tracking-[-0.012em] sm:pl-8 sm:text-[20px] ${s.rhythm[i] ? "font-semibold" : "font-medium text-quiet"}`}><span className="sm:hidden">{d.slice(0, 3)}</span><span className="max-sm:hidden">{d}</span></th>
                      {[...FORMATS, null].map((f) => {
                        const on = s.rhythm[i] === f;
                        return (
                          <td key={f ?? "none"} className="p-1.5">
                            <label className={`flex h-12 items-center justify-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-black ${on ? (f ? "bg-brand text-white" : "bg-hair") : "hover:bg-tint"}`}>
                              <input type="radio" name={`day-${i}`} aria-label={`${d}: ${f ? FORMAT_LABEL[f] : "No post"}`} checked={on} onChange={() => change({ rhythm: s.rhythm.map((x, j) => (j === i ? f : x)) })} className="sr-only" />
                              {f && on ? <FormatMark format={f} /> : <span aria-hidden className={on ? "h-0.5 w-4 bg-black" : "size-1.5 rounded-full border border-quiet"} />}
                            </label>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="stage mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-7 overflow-hidden rounded-panel p-6 text-stage-text sm:p-10">
          <div>
            <p className="display text-[clamp(44px,5vw,72px)] text-stage-title">{slots.length} posts, <span className="accent-serif">{perWeek} a week</span></p>
            <p className="mt-5 text-[17px]">{dayMonth(s.startDate)} to {dayMonth(last)}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" disabled={blocked} onClick={withoutAi}>{ws.plan ? "Update dates, keep hooks" : "Set up without hooks"}</Button>
            <Button variant="yellow" disabled={blocked} onClick={() => (ws.plan ? setAsking(true) : write())}>{plan.busy ? "Writing your plan" : ws.plan ? "Write a new plan" : "Write my plan"}</Button>
          </div>
          <p role="status" className="w-full empty:hidden">{plan.busy ? `Writing ${open.length} hooks. This can take a couple of minutes, so keep this page open.` : ""}</p>
          {plan.error && <div className="w-full"><AiNotice error={plan.error} /></div>}
        </div>
      </Page>

      <Dialog open={asking} onClose={() => setAsking(false)} label="Write a new plan" className="m-auto w-[min(460px,calc(100vw-32px))] rounded-panel bg-white">
        <div className="p-7">
          <h2 className="text-[28px] leading-none">Write a new plan?</h2>
          <p className="mt-3 text-quiet">
            {open.length} {open.length === 1 ? "post" : "posts"} will be written again.{" "}
            {kept.length ? `The ${kept.length} you edited will stay exactly as ${kept.length === 1 ? "it is" : "they are"}.` : "You haven’t edited any posts, so the whole plan will be replaced."}
          </p>
          {lost > 0 && <p className="mt-2 font-semibold">{lost} edited {lost === 1 ? "post falls" : "posts fall"} outside the new dates and will be removed.</p>}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => setAsking(false)}>Cancel</Button>
            <Button onClick={write}>Write new plan</Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
