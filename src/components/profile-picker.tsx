"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SAMPLES } from "@/data/samples";
import { ROLE_LABEL } from "@/lib/options";
import { OWN_ID, actions, useStudio } from "@/lib/store";
import { Arrow, Chip, Logo } from "./editorial/kit";
import { QuoteCard } from "./quote-card";
import { Portrait } from "./ui";

const card = "group relative flex h-full w-full overflow-hidden rounded-panel text-left shadow-paper transition-transform duration-200 lg:min-h-[400px] lg:flex-col lg:hover:-translate-y-1.5 max-lg:items-center max-lg:gap-4 max-lg:p-4";
const round = "grid size-11 shrink-0 place-items-center rounded-full";

export function ProfilePicker() {
  const { ready, workspaces } = useStudio();
  const router = useRouter();
  const own = workspaces[OWN_ID];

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
            <button type="button" disabled={!ready} className={`${card} bg-yellow text-black`} onClick={() => { actions.openOwn(); router.push(own?.setupDone ? "/calendar" : "/setup"); }}>
              <span className="flex min-w-0 flex-1 flex-col lg:p-6">
                <span className="font-display text-[24px] font-semibold leading-[1.05] tracking-[-0.025em] lg:text-[40px]">{own ? (own.brand.name ? `Continue as ${own.brand.name}` : "Continue your own setup") : <>Start with your own <span className="accent-serif">brand</span></>}</span>
                <span className="mt-2 leading-snug max-lg:text-[14px] lg:mt-4">{own ? "Pick up where you left off." : "Fourteen short questions, one at a time."}</span>
                <span className="mt-auto flex items-center justify-between pt-4 font-semibold max-lg:hidden">{own ? "Continue" : "Set up"}<span className={`${round} bg-black text-white`}><Arrow className="size-5" /></span></span>
              </span>
              <Arrow className="size-5 shrink-0 lg:hidden" />
            </button>
          </li>
        </ul>
      </main>
      <p className="px-5 pb-5 text-[13px] sm:px-10 sm:pb-8">Not made by or linked to LinkedIn. Your work stays in this browser.</p>
    </div>
  );
}
