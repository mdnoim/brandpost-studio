"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { coach } from "@/data/samples/coach";
import { consultant } from "@/data/samples/consultant";
import { founder } from "@/data/samples/founder";
import { TONE_LABEL } from "@/lib/options";
import { actions, useStudio } from "@/lib/store";
import type { Brand, Workspace } from "@/lib/types";
import { BrandField, FIELD, safeBrand, validate, type BrandKey } from "./brand-form";
import { Arrow, Chip, Logo } from "./editorial/kit";
import { roundButton } from "./editorial/round-button";
import { QuoteCard } from "./quote-card";
import { SlideDesign } from "./slide-design";

const QUESTIONS: { field: BrandKey; ask: [string, string] }[] = [
  { field: "role", ask: ["So, what do", "you do?"] },
  { field: "name", ask: ["And what do", "we call you?"] },
  { field: "headline", ask: ["Sum yourself up", "in one line."] },
  { field: "industry", ask: ["What’s your", "field?"] },
  { field: "audiences", ask: ["Who should", "stop scrolling?"] },
  { field: "aim", ask: ["And what should", "happen next?"] },
  { field: "offer", ask: ["What do you", "sell or build?"] },
  { field: "tone", ask: ["How do you", "sound?"] },
  { field: "words", ask: ["You, in", "three words?"] },
  { field: "examples", ask: ["Any posts", "you like?"] },
  { field: "look", ask: ["What should your", "posts look like?"] },
  { field: "colors", ask: ["Which colors", "are yours?"] },
  { field: "font", ask: ["Which letters", "feel like you?"] },
  { field: "headshot", ask: ["Last one. Got", "a photo?"] },
];
const LOOK: BrandKey[] = ["look", "colors", "font", "headshot"];

/** People who come back land on the first thing they haven’t answered. */
function resumeAt(b: Brand) {
  const missing = validate(b);
  const i = QUESTIONS.findIndex((q) => missing[q.field]);
  return i < 0 ? QUESTIONS.findIndex((q) => q.field === "examples") : i;
}

export function Setup() {
  const { ready, workspace } = useStudio();
  const router = useRouter();
  useEffect(() => {
    if (ready && !workspace) router.replace("/start");
  }, [ready, workspace, router]);
  return workspace ? <Questions ws={workspace} /> : <div className="stage min-h-dvh"><span className="sr-only">Loading your work</span></div>;
}

function Questions({ ws: { id, brand } }: { ws: Workspace }) {
  const router = useRouter();
  const [at, setAt] = useState(() => resumeAt(brand));
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const moving = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(moving.current), []);
  const { field, ask } = QUESTIONS[at];
  const error = tried ? validate(brand)[field] : undefined;
  const last = at === QUESTIONS.length - 1;
  const change = (c: Partial<Brand>) => actions.setBrand(id, c);

  function move(to: number) {
    clearTimeout(moving.current);
    setTried(false);
    setAt(to);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      (form.current?.querySelector<HTMLElement>("input.field-big, textarea.field-big") ?? form.current?.querySelector("h1"))?.focus({ preventScroll: true });
    });
  }
  /** One tap answers this question, so it moves on by itself. The short pause lets people see what they picked. */
  function commit() {
    clearTimeout(moving.current);
    moving.current = setTimeout(() => move(at + 1), 200);
  }
  function next(e: React.FormEvent) {
    e.preventDefault();
    if (validate(brand)[field]) {
      setTried(true);
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('input[aria-invalid="true"], textarea[aria-invalid="true"], fieldset input')?.focus());
      return;
    }
    if (!last) return move(at + 1);
    // Someone can only get here with everything answered, but saved work can be edited in another tab.
    const gap = resumeAt(brand);
    if (validate(brand)[QUESTIONS[gap].field]) return move(gap);
    actions.finishSetup(id);
    router.push("/strategy");
  }

  const preview = field === "role" ? example(brand.role) : <QuoteCard brand={safeBrand(brand)} text={brand.tone ? TONE_LABEL[brand.tone].example : "Say the useful thing first."} />;

  return (
    <form ref={form} noValidate onSubmit={next} className="stage flex min-h-dvh flex-col overflow-hidden">
      <header className="flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8">
        <Logo />
        <Link href="/start" onClick={() => actions.logOut(false)} className="rounded-full"><Chip tone="line" className="hover:bg-white hover:text-black">Save and exit</Chip></Link>
      </header>

      <main className="relative flex flex-1 flex-col justify-center px-5 py-10 sm:px-10 lg:pl-[8vw]">
        <div key={field} className="relative z-10 w-full max-w-[720px]">
          <h1 tabIndex={-1} className="font-serif text-[min(14.5vw,64px)] !font-normal italic leading-[0.86] tracking-[-0.025em] text-stage-title outline-none lg:text-[clamp(76px,7.4vw,116px)]">
            <span className="text-[0.62em]">{ask[0]}</span><br /><span className="text-yellow">{ask[1]}</span>
          </h1>
          <p id={`${field}-hint`} className="mt-6 max-w-[44ch] text-[17px]">{FIELD[field].hint}</p>
          <fieldset className="mt-8 min-w-0">
            <legend className="sr-only">{FIELD[field].label}</legend>
            <BrandField big field={field} brand={brand} error={error} onChange={change} onCommit={field === "role" ? commit : undefined} />
            {field === "audiences" && (
              <div className="mt-7">
                <label htmlFor="audienceNote" className="font-semibold">{FIELD.audienceNote.label}</label>
                <p id="audienceNote-hint" className="mb-2 text-sm">{FIELD.audienceNote.hint}</p>
                <BrandField big field="audienceNote" brand={brand} onChange={change} />
              </div>
            )}
          </fieldset>
          {error && <p id={`${field}-error`} role="alert" className="mt-4 font-semibold">{error}</p>}
          {LOOK.includes(field) && <div className="mt-8 w-[200px] shadow-paper lg:hidden">{preview}</div>}
        </div>
        <div aria-hidden className="pointer-events-none absolute right-[2vw] top-1/2 w-[clamp(260px,27vw,420px)] -translate-y-1/2 max-lg:hidden">
          <div className="rotate-[7deg] shadow-paper">{preview}</div>
          <Chip className="absolute -left-6 -top-3 rotate-[-4deg] shadow-panel">A post, in your colors</Chip>
        </div>
      </main>

      <footer className="relative z-10 flex items-center gap-3 px-5 pb-6 sm:px-10 sm:pb-9 lg:pl-[8vw]">
        <div role="img" aria-label={`Question ${at + 1} of ${QUESTIONS.length}`} className="mr-auto flex items-center gap-1.5 sm:gap-2">
          {QUESTIONS.map((q, i) => <span key={q.field} className={`h-1.5 rounded-full sm:h-2 ${i === at ? "w-5 bg-yellow sm:w-7" : `w-1.5 sm:w-2 ${i < at ? "bg-white" : "bg-white/40"}`}`} />)}
        </div>
        {at > 0 && <button type="button" aria-label="Previous question" onClick={() => move(at - 1)} className="grid size-12 shrink-0 place-items-center rounded-full border border-white/60 hover:bg-white hover:text-black sm:size-14"><Arrow back className="size-5 sm:size-6" /></button>}
        {/* Not needed for the first question, but it helps people who come back or use a keyboard. */}
        {(field !== "role" || brand.role) && <button type="submit" aria-label={last ? "Finish setup" : "Next question"} className={`${roundButton} size-16 sm:size-[76px]`}><Arrow className="size-7 sm:size-8" /></button>}
      </footer>
    </form>
  );
}

function example(role: string | null) {
  if (role === "founder") return <QuoteCard brand={founder.brand} text={founder.posts[6][0]} />;
  if (role === "consultant") return <SlideDesign brand={consultant.brand} slides={[{ layout: "framework", title: "Rewrite your About page", body: "Facts\nOrder\nVerbs\nProof" }]} />;
  if (role === "creator") return <QuoteCard brand={founder.brand} on="accent" text={founder.posts[21][0]} />;
  if (role === "other") return <QuoteCard brand={consultant.brand} on="main" text="Eight things to settle before the trade show" />;
  return <QuoteCard brand={coach.brand} text={coach.posts[7][0]} />;
}
