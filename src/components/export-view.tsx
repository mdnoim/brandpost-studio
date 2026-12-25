"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addDays, dayMonth, longDate } from "@/lib/dates";
import { captionsPdf } from "@/lib/export-booklet";
import { visualOf } from "@/lib/prompt";
import { brandFor } from "@/lib/slides";
import { CannotMakeVideo, download } from "@/lib/export-media";
import { captionsCsv, designsZip, fingerprint, hasDesign, missing } from "@/lib/export-plan";
import { FORMAT_LABEL } from "@/lib/options";
import { PLAN_DAYS, WEEK_NAMES, weeksOf } from "@/lib/plan";
import { actions } from "@/lib/store";
import type { Plan, PlanPost, Workspace } from "@/lib/types";
import { curly } from "@/lib/typography";
import { useWorkspace } from "@/lib/use-workspace";
import { PostVisual } from "./editorial/feed-post";
import { Hero, Page, heroTitle } from "./editorial/hero";
import { Arrow, FormatTag } from "./editorial/kit";
import { roundButton } from "./editorial/round-button";
import { smallButton } from "./editors/editor";
import { Button, Switch } from "./ui";

type Kind = "csv" | "pdf" | "zip";

export function ExportView() {
  const ws = useWorkspace();
  if (!ws) return null;
  if (ws.plan?.posts.length) return <Downloads ws={ws} plan={ws.plan} />;
  return (
    <div className="stage flex min-h-[80dvh] flex-col justify-center px-5 lg:px-[8vw]">
      <h1 className={heroTitle}><span className="text-[0.62em]">Nothing to export</span><br /><span className="accent-serif">just yet</span></h1>
      <Link href="/strategy" className="mt-9 inline-flex items-center gap-4 self-start rounded-full text-[18px] font-semibold"><span className={`${roundButton} size-16`}><Arrow /></span>Make a plan first</Link>
    </div>
  );
}

function Downloads({ ws, plan }: { ws: Workspace; plan: Plan }) {
  const [week, setWeek] = useState<number | null>(null);
  const [videos, setVideos] = useState(false);
  const [job, setJob] = useState<{ kind: Kind; text: string; share: number } | null>(null);
  const [result, setResult] = useState<{ kind: Kind; lines: string[]; bad?: boolean } | null>(null);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const weeks = weeksOf(plan.startDate).map((w) => plan.posts.filter((p) => w.includes(p.date)));
  const posts = week === null ? plan.posts : weeks[week];
  const last = addDays(plan.startDate, PLAN_DAYS - 1);
  const count = (f: PlanPost["format"]) => posts.filter((p) => p.format === f && visualOf(ws.brand, p) === "design" && hasDesign(ws.brand, p, true)).length;
  const prompts = posts.filter((p) => visualOf(ws.brand, p) === "prompt" && hasDesign(ws.brand, p, true)).length;
  const inZip = posts.filter((p) => hasDesign(ws.brand, p, videos));
  const unready = posts.filter((p) => missing(ws.brand, p)).length;
  const exported = (p: PlanPost) => ws.exported?.[p.id] === fingerprint(brandFor(ws, p), p);
  const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

  async function run(kind: Kind) {
    const ctl = (abort.current = new AbortController());
    const range = week === null ? "30-days" : `week-${WEEK_NAMES[week]}`;
    const name = `${ws.brand.name || "my"} ${range}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-");
    const show = (text: string, share: number) => setJob({ kind, text, share });
    show("Starting", 0);
    setResult(null);
    try {
      let included = posts;
      let lines: string[] = [];
      if (kind === "csv") download(captionsCsv(ws, posts), `${name}-captions.csv`);
      else if (kind === "pdf") {
        const blob = await captionsPdf(ws, posts, week === null ? ["30-day", "plan"] : ["Week", WEEK_NAMES[week]], (n) => show(`Page ${n} of ${posts.length}`, n / posts.length));
        if (ctl.signal.aborted) return setJob(null);
        download(blob, `${name}-captions.pdf`);
      } else {
        const zip = await designsZip(ws, posts, videos, ctl.signal, show);
        download(zip.blob, `${name}-designs.zip`);
        included = zip.included;
        lines = zip.notes;
      }
      actions.markExported(ws.id, Object.fromEntries(included.map((p) => [p.id, fingerprint(brandFor(ws, p), p)])));
      setResult({ kind, lines: [`Downloaded. ${plural(included.length, "post")} in the file.`, ...lines] });
    } catch (e) {
      if (!ctl.signal.aborted) {
        console.error(e);
        setResult({ kind, bad: true, lines: [e instanceof CannotMakeVideo ? "This browser can’t make MP4 files. Turn videos off, or open the page in a current version of Chrome or Edge on a computer." : "The file couldn’t be made. Close other heavy tabs and try again."] });
      }
    }
    setJob(null);
  }

  const row = (kind: Kind, title: string, text: React.ReactNode, label: string, disabled = false) => {
    const busy = job?.kind === kind;
    return (
      <section aria-labelledby={`x-${kind}`} className="grid items-center gap-x-10 gap-y-4 px-5 py-7 sm:px-8 lg:min-h-[132px] lg:grid-cols-[230px_minmax(0,1fr)_auto]">
        <h2 id={`x-${kind}`} className="text-[24px] !font-semibold leading-none">{title}</h2>
        <div className="max-w-[56ch] text-quiet">
          {text}
          {result?.kind === kind && <div role={result.bad ? "alert" : "status"} className={`mt-2 font-medium ${result.bad ? "text-black" : "text-done"}`}>{result.lines.map((l) => <p key={l}>{l}</p>)}</div>}
        </div>
        {busy ? (
          <div className="w-full lg:w-[300px]">
            <div className="flex min-h-9 items-center justify-between gap-3 text-sm"><p role="status" className="font-semibold tabular-nums">{job.text}</p>{kind !== "csv" && <button type="button" className={smallButton} onClick={() => abort.current?.abort()}>Cancel</button>}</div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-tint"><div className="h-full bg-brand transition-[width]" style={{ width: `${job.share * 100}%` }} /></div>
          </div>
        ) : (
          <Button disabled={!!job || disabled} variant={kind === "zip" ? "primary" : "secondary"} onClick={() => run(kind)} className="max-lg:justify-self-start lg:min-w-[190px]">{label}</Button>
        )}
      </section>
    );
  };

  const visuals = plan.posts.filter((p) => visualOf(ws.brand, p) === "design").slice(0, 3);
  const pick = "flex h-11 shrink-0 cursor-pointer items-center rounded-full border px-5 text-[15px] font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2";
  return (
    <>
      <Hero
        title={<><span className="text-[0.84em]">Take it</span> <span className="accent-serif !text-[1.5em]">with you</span></>}
        visual={visuals.map((p, i) => (
          <div key={p.id} className="absolute w-[228px] shadow-paper" style={{ left: i * 122, top: [46, 0, 62][i], rotate: `${[-8, 2, 9][i]}deg`, zIndex: [1, 3, 2][i] }}><PostVisual ws={ws} post={p} /></div>
        ))}
      >
        The words, the designs, or both. Made here in your browser.
      </Hero>
      <Page>
        <div className="panel divide-y divide-hair">
          <div role="radiogroup" aria-label="What to export" className="no-scrollbar relative flex gap-2 overflow-x-auto px-5 py-5 sm:px-8">
            {[null, ...weeks.keys()].map((n) => (n !== null && !weeks[n].length ? null : (
              <label key={String(n)} className={`${pick} ${week === n ? "border-black bg-black text-white" : "border-hair hover:border-black"}`}>
                <input type="radio" name="range" checked={week === n} disabled={!!job} onChange={() => { setWeek(n); setResult(null); }} className="sr-only" />
                {n === null ? "All 30 days" : `Week ${WEEK_NAMES[n]}`}
              </label>
            )))}
          </div>
          {row(
            "zip",
            "Designs",
            <>
              <p>{inZip.length ? <>A ZIP with a folder for each day: {[count("image") && plural(count("image"), "image"), count("carousel") && `${plural(count("carousel"), "carousel")} as PDF and PNG`, videos && count("video") && plural(count("video"), "video"), prompts && plural(prompts, "prompt")].filter(Boolean).join(", ")}, and the text to paste.</> : "No finished designs or prompts in these days yet."}</p>
              {count("video") > 0 && (
                <label className="mt-4 flex items-center gap-3 text-black">
                  <Switch checked={videos} disabled={!!job} onChange={setVideos} />
                  <span className="text-[15px]"><span className="font-medium">Add {plural(count("video"), "video")}</span><span className="block text-sm text-quiet">Each one can take a minute. Keep this tab open.</span></span>
                </label>
              )}
            </>,
            "Download ZIP",
            !inZip.length,
          )}
          {row("pdf", "Captions, PDF", <p>A page for each post with its hook, caption, hashtags and first comment. Good for reading through or sending to someone.</p>, "Download PDF")}
          {row("csv", "Captions, CSV", <p>One row for each post. Opens in Excel, Google Sheets and Numbers.</p>, "Download CSV")}
        </div>

        <section aria-labelledby="check" className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-1">
            <h2 id="check" className="display text-[clamp(32px,3.6vw,48px)]">Before you <span className="accent-serif">post</span></h2>
            <p className="text-quiet">{unready ? `${posts.length - unready} of ${posts.length} are ready. The others need something from you.` : `All ${posts.length} are ready.`}</p>
          </div>
          <ul className="panel mt-6 divide-y divide-hair overflow-hidden">
            {posts.map((p) => {
              const need = missing(ws.brand, p);
              const out = exported(p);
              return (
                <li key={p.id}>
                  <Link href={`/calendar/${p.id}`} aria-label={`${longDate(p.date)}. ${FORMAT_LABEL[p.format]}. ${p.hook || "No hook yet"} ${need ?? "Ready"}${out ? ", exported" : ""}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1.5 px-5 py-4 hover:bg-tint/40 focus-visible:-outline-offset-2 sm:px-8 lg:grid-cols-[110px_110px_minmax(0,1fr)_auto]">
                    <span className="text-[15px] text-quiet max-lg:order-1">{dayMonth(p.date)}</span>
                    <span className="max-lg:order-2 max-lg:justify-self-end"><FormatTag format={p.format} /></span>
                    <span className="truncate font-display text-[17px] font-semibold tracking-[-0.008em] max-lg:order-3 max-lg:col-span-2">{p.hook ? curly(p.hook) : "Add a hook"}</span>
                    <span className={`flex items-center gap-2 text-sm font-medium max-lg:order-4 max-lg:col-span-2 ${need ? "text-black" : "text-done"}`}>
                      <span aria-hidden className={`size-2 rounded-full ${need ? "border-[1.5px] border-black" : "bg-done"}`} />{need ?? (out ? "Exported" : "Ready")}{need && out && <span className="text-quiet">Exported</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 px-1 text-sm text-quiet">Plan runs {dayMonth(plan.startDate)} to {dayMonth(last)}. Change a post after exporting and it goes back to Ready.</p>
        </section>
      </Page>
    </>
  );
}
