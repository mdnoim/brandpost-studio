"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SAMPLES } from "@/data/samples";
import { ROLE_LABEL } from "@/lib/options";
import { actions, ownProfiles, useStudio } from "@/lib/store";
import type { Workspace } from "@/lib/types";
import { Arrow, Chip, Logo } from "./editorial/kit";
import { QuoteCard } from "./quote-card";
import { Confirm, Portrait } from "./ui";

const card = "group relative flex h-full w-full overflow-hidden rounded-panel text-left shadow-paper transition-transform duration-200 lg:min-h-[400px] lg:flex-col lg:hover:-translate-y-1.5 max-lg:items-center max-lg:gap-4 max-lg:p-4";
const round = "grid size-11 shrink-0 place-items-center rounded-full";

export function ProfilePicker() {
  const { ready, workspaces } = useStudio();
  const router = useRouter();
  // Someone who left before typing a name has nothing to come back to by name.
  const own = ownProfiles(workspaces).filter((w) => w.setupDone || w.brand.name.trim() || w.brand.role);
  const [removing, setRemoving] = useState<Workspace | null>(null);

  return (
    <div className="stage flex min-h-dvh flex-col overflow-hidden text-stage-text">
      <header className="flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8">
        <Link href="/" className="rounded-full"><Logo className="text-[22px]" /></Link>
        <Chip tone="line">Concept project</Chip>
      </header>
      <main className="flex flex-1 flex-col justify-center gap-9 px-5 py-10 sm:px-10 lg:gap-12">
        <div className="items-end justify-between gap-10 lg:flex">
          <h1 className="display text-[clamp(48px,6.6vw,104px)] text-stage-title"><span className="text-[0.72em]">Whose</span> <span className="accent-serif">brand</span><br />is it today?</h1>
          <p className="max-w-[350px] text-[17px] max-lg:mt-6">Look around with a sample that already has a full plan, or set up your own. The sample people and companies are fictional, and their portraits are made with AI.</p>
        </div>
        {own.length > 0 && (
          <section aria-labelledby="saved">
            <h2 id="saved" className="font-display text-[22px] font-semibold tracking-[-0.022em]">Saved in this browser</h2>
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {own.map((w) => {
                const name = w.brand.name.trim() || "Unfinished setup";
                return (
                  <li key={w.id} className="flex max-w-full items-center rounded-full bg-white p-1.5 text-black">
                    <button type="button" aria-label={`Continue as ${name}`} onClick={() => { actions.openOwn(w.id); router.push(w.setupDone ? "/calendar" : "/setup"); }} className="flex min-w-0 items-center gap-3 rounded-full pr-3 text-left hover:underline">
                      <Portrait brand={w.brand} className="size-11 shrink-0" />
                      <span className="min-w-0"><span className="block truncate font-semibold leading-tight">{name}</span><span className="block text-[13px] leading-tight text-quiet">{w.setupDone ? "Open plan" : "Finish setup"}</span></span>
                    </button>
                    <button type="button" aria-label={`Remove ${name}`} onClick={() => setRemoving(w)} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-tint">
                      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <ul className="grid gap-3 lg:grid-cols-4 lg:gap-5">
          {SAMPLES.map((s, i) => {
            const brand = workspaces[s.id]?.brand ?? s.brand;
            return (
              <li key={s.id}>
                <button type="button" disabled={!ready} className={`${card} bg-white text-black`} onClick={() => { actions.openSample(s.id); router.push("/calendar"); }}>
                  <span aria-hidden className="relative block h-[170px] w-full overflow-hidden max-lg:hidden" style={{ background: brand.colors.background }}>
                    <span className="absolute left-1/2 top-7 block w-[62%] -translate-x-1/2 shadow-paper" style={{ rotate: `${[-5, 4, -3][i]}deg` }}><QuoteCard brand={brand} text={s.posts[[12, 6, 10][i]][0]} /></span>
                  </span>
                  <Portrait brand={brand} className="size-14 lg:hidden" />
                  <span className="flex min-w-0 flex-1 flex-col lg:p-5">
                    <span className="font-display text-[22px] font-semibold leading-tight tracking-[-0.022em]">{brand.name}</span>
                    <span className="text-sm text-quiet">{ROLE_LABEL[brand.role ?? "other"]}</span>
                    <span className="mt-2 leading-snug max-lg:text-[14px]">{s.summary}</span>
                    <span className="mt-auto flex items-center justify-between pt-4 font-semibold max-lg:hidden">Open plan<span className={`${round} bg-tint transition-colors group-hover:bg-black group-hover:text-white`}><Arrow className="size-5" /></span></span>
                  </span>
                  <Arrow className="size-5 shrink-0 lg:hidden" />
                </button>
              </li>
            );
          })}
          <li>
            <button type="button" disabled={!ready} className={`${card} bg-yellow text-black`} onClick={() => { actions.startNew(); router.push("/setup"); }}>
              <span className="flex min-w-0 flex-1 flex-col lg:p-6">
                <span className="font-display text-[24px] font-semibold leading-[1.05] tracking-[-0.025em] lg:text-[40px]">Start with your own <span className="accent-serif">brand</span></span>
                <span className="mt-2 leading-snug max-lg:text-[14px] lg:mt-4">Fourteen short questions, one at a time.</span>
                <span className="mt-auto flex items-center justify-between pt-4 font-semibold max-lg:hidden">Set up<span className={`${round} bg-black text-white`}><Arrow className="size-5" /></span></span>
              </span>
              <Arrow className="size-5 shrink-0 lg:hidden" />
            </button>
          </li>
        </ul>
      </main>
      <p className="px-5 pb-5 text-[13px] sm:px-10 sm:pb-8">Not made by or linked to LinkedIn. Your work stays in this browser.</p>
      <Confirm
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={`Remove ${removing?.brand.name.trim() || "this setup"}?`}
        body="This brand, its strategy and its plan will be deleted from this browser. This can’t be undone."
        action="Remove"
        onConfirm={() => removing && actions.remove(removing.id)}
      />
    </div>
  );
}
