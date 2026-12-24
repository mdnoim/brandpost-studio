"use client";

import { TONE_LABEL } from "@/lib/options";
import { actions } from "@/lib/store";
import { useWorkspace } from "@/lib/use-workspace";
import { BrandField, FIELD, safeBrand, validate, type BrandKey } from "./brand-form";
import { Hero, Page } from "./editorial/hero";
import { Chip } from "./editorial/kit";
import { QuoteCard } from "./quote-card";

const SECTIONS: [string, string, BrandKey[]][] = [
  ["About", "you", ["role", "name", "headline", "industry"]],
  ["Audience and", "aim", ["audiences", "audienceNote", "aim", "offer"]],
  ["Your", "voice", ["tone", "words", "examples"]],
  ["Your", "look", ["look", "colors", "font", "headshot"]],
];

export function BrandView() {
  const ws = useWorkspace();
  if (!ws) return null;
  const errors = validate(ws.brand);
  const brand = safeBrand(ws.brand);
  const hook = ws.plan?.posts.find((p) => p.hook)?.hook ?? (ws.brand.tone ? TONE_LABEL[ws.brand.tone].example : "Say the useful thing first.");
  return (
    <>
      <Hero title={<><span className="text-[0.84em]">Build your</span> <span className="accent-serif !text-[1.5em]">brand</span></>}>
        Changes save as you type, and new posts will use them. Posts already in your calendar stay as they are.
      </Hero>
      <Page>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10">
          <div className="space-y-5">
            {SECTIONS.map(([a, b, fields]) => (
              <section key={b} aria-label={`${a} ${b}`} className="panel grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 p-5 sm:p-8 xl:grid-cols-[190px_minmax(0,1fr)]">
                <h2 className="text-[30px] leading-[0.95]">{a} <span className="accent-serif">{b}</span></h2>
                <div className="space-y-8">
                  {fields.map((f) => (
                    <div key={f}>
                      <label htmlFor={f} className="block font-semibold">{FIELD[f].label}</label>
                      {FIELD[f].hint && <p id={`${f}-hint`} className="text-sm text-quiet">{FIELD[f].hint}</p>}
                      <div className="mt-3"><BrandField field={f} brand={ws.brand} error={errors[f]} onChange={(c) => actions.setBrand(ws.id, c)} /></div>
                      {errors[f] && <p id={`${f}-error`} className="mt-2 text-sm font-semibold">{errors[f]}</p>}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
          <aside aria-label="Preview" className="max-lg:hidden lg:sticky lg:top-6">
            <div className="stage overflow-hidden rounded-panel border border-white p-8">
              <div className="rotate-[-3deg] shadow-paper"><QuoteCard brand={brand} text={hook} /></div>
              <Chip className="mt-8">A post, in your colors</Chip>
            </div>
          </aside>
        </div>
      </Page>
    </>
  );
}
