"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isHex } from "@/lib/color";
import { LOOKS, lookNamed, lookOf, stockColors } from "@/lib/looks";
import { stylesOf } from "@/lib/slides";
import { DESIGN_TYPES, cleanLink, isProfile, linkImage, pinterestSearch, siteName } from "@/lib/links";
import { closer, readReference } from "@/lib/reference";
import { HIGHLIGHTS, PHOTO_SLOTS, SHAPES, TYPE_SIZES, type Brand, type Look, type Reference } from "@/lib/types";
import { useAi, useAllowance } from "@/lib/use-ai";
import { chosen, type A11y } from "./brand-form";
import { buttonClass } from "./button-class";
import { PhotoButton } from "./photo-button";
import { VisualPicker } from "./editorial/visual-choice";
import { SlideDesign } from "./slide-design";
import { Button } from "./ui";

const SAMPLE = { layout: "quote", title: "Say the useful thing first", body: "" } as const;

type Choice = { label: string; key: "photo" | "shape" | "place" | "align" | "size" | "highlight"; options: [string, string][] };
const names = (list: readonly string[], own: Record<string, string>) => list.map((x): [string, string] => [x, own[x] ?? x[0].toUpperCase() + x.slice(1)]);
const CHOICES: Choice[] = [
  { label: "Photo", key: "photo", options: names(PHOTO_SLOTS, { full: "Behind the words" }) },
  { label: "Shape", key: "shape", options: names(SHAPES, { block: "Color block" }) },
  { label: "Words sit", key: "place", options: names(["top", "middle", "bottom"], {}) },
  { label: "Lined up", key: "align", options: names(["left", "center"], {}) },
  { label: "Heading size", key: "size", options: names(TYPE_SIZES, {}) },
  { label: "Last word", key: "highlight", options: names(HIGHLIGHTS, { none: "Plain", color: "In color", box: "In a box", underline: "Underlined" }) },
];
const DEFAULTS = { photo: "none", shape: "none", size: "medium", highlight: "none" } as const;

/** Where the look of every design comes from: a link, the user's own image, or a built-in style. */
export function Inspiration({ a11y, brand, big, onChange }: { a11y: A11y; brand: Brand; big: boolean; onChange: (c: Partial<Brand>) => void }) {
  const [type, setType] = useState<string>(DESIGN_TYPES[0]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [profile, setProfile] = useState("");
  const [over, setOver] = useState(false);
  const [reading, setReading] = useState(false);
  const ai = useAi();
  const aiOn = useAllowance()?.aiOn ?? false;
  const { run } = ai;
  const file = useRef<HTMLInputElement>(null);
  const look = lookOf(brand);
  const { reference } = brand;
  const fresh = !reference && stockColors(brand);
  const set = stylesOf(brand);
  const wantsPhoto = set ? set.some((s) => (s.look.photo ?? "none") !== "none") : (look.photo ?? "none") !== "none";
  // Half-typed color codes can't be drawn.
  const drawable = Object.values(brand.colors).every(isHex) ? brand : { ...brand, colors: LOOKS[0].colors };

  const apply = useCallback(async (images: Blob[], link: string | null) => {
    setBusy(true);
    setNote("");
    setProfile("");
    try {
      // The browser reads it first, so there is something to see at once. Claude then looks closer.
      const { reference: r, jpeg } = await readReference(images, brand, link);
      onChange({ reference: r, look: r.look, colors: r.colors });
      setText("");
      if (aiOn) {
        setReading(true);
        const seen = r.set ? (await run({ task: "looks", count: r.set.length, image: jpeg }))?.looks : [await run({ task: "look", image: jpeg })].flatMap((x) => x ?? []);
        if (seen?.length) {
          const c = await closer(r, seen);
          onChange({ reference: c, look: c.look, colors: c.colors, ...(c.font && { font: c.font }) });
        }
      }
    } catch (e) {
      setNote(e instanceof Error ? e.message : "That image couldn’t be opened.");
    }
    setBusy(false);
    setReading(false);
  }, [brand, onChange, aiOn, run]);

  async function takeLink() {
    const link = cleanLink(text);
    if (!link) return setNote("That doesn’t look like a link. Open the post, then copy its link.");
    if (isProfile(link)) return setProfile(link);
    setBusy(true);
    setNote("");
    const image = await linkImage(link);
    if (image) return apply([image], link);
    setBusy(false);
    setNote(`We couldn’t get the picture from ${siteName(link)}. Some posts only open for people who are logged in. Copy the picture or take a screenshot, then paste or upload it here.`);
  }

  // Lets people copy a picture on any site and paste it anywhere on this page.
  const latest = useRef({ apply, text });
  useEffect(() => { latest.current = { apply, text }; });
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const images = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith("image/"));
      if (!images.length) return;
      e.preventDefault();
      void latest.current.apply(images, cleanLink(latest.current.text));
    };
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, []);

  const removeReference = () => reference && onChange({ reference: null, look: reference.own.look, colors: reference.own.colors, ...(reference.own.font && { font: reference.own.font }) });

  return (
    <div role="group" {...a11y} aria-invalid={undefined} className={big ? "rounded-panel bg-white p-4 text-black sm:p-5" : ""}>
      <div role="group" aria-label="Kind of design" className="flex flex-wrap gap-1.5">
        {DESIGN_TYPES.map((t) => <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={`h-9 rounded-full border px-3.5 text-sm font-medium ${chosen(type === t, big)}`}>{t}</button>)}
      </div>
      <a href={pinterestSearch(brand.industry, type)} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "mt-3 w-full sm:w-auto")}>
        Find inspiration on Pinterest
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 17 17 7M8.500 7H17v8.500" /></svg>
        <span className="sr-only">, opens in a new tab</span>
      </a>

      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = [...e.dataTransfer.files]; if (f.length) void apply(f, null); }}
        className={`mt-3 rounded-card border border-dashed p-3 sm:p-4 ${over ? "border-black bg-tint" : "border-quiet"}`}
      >
        {reference?.set ? (
          <StyleSet reference={reference} brand={drawable} on={Boolean(set)} busy={busy} reading={reading} onChange={onChange} onReplace={() => file.current?.click()} onRemove={removeReference} />
        ) : reference ? (
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- a data URL from the user’s own browser */}
            <img src={reference.image} alt="Your inspiration" className="h-[120px] w-[96px] shrink-0 rounded-[8px] object-cover" />
            <div aria-hidden className="w-[96px] shrink-0 overflow-hidden rounded-[8px] border border-hair"><SlideDesign brand={drawable} slides={[SAMPLE]} preview /></div>
            <div className="min-w-[200px] flex-1 text-sm">
              <p className="font-semibold">{look.id === "reference" ? "Your designs follow this image" : "Your designs use its colors"}</p>
              <p className="mt-0.5 text-quiet" aria-live="polite">{reading ? "Claude is looking closer at it…" : reference.close ? "We took its colors, lettering and layout, not its content." : "We took its colors and layout, not its content."}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-medium">
                {look.id !== "reference" && <button type="button" onClick={() => onChange({ look: reference.look })} className="underline underline-offset-4">Use its layout</button>}
                <button type="button" disabled={busy} onClick={() => file.current?.click()} className="underline underline-offset-4">Change</button>
                <button type="button" disabled={busy} onClick={removeReference} className="underline underline-offset-4">Remove</button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <label htmlFor="link" className="block text-sm font-semibold">Found something, on any site? Paste its link or the picture itself</label>
            <div className="mt-2 flex flex-wrap gap-2">
              <input id="link" value={text} inputMode="url" autoComplete="off" placeholder="Link from Pinterest, Instagram, Facebook…" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void takeLink(); } }} className="field !w-auto min-w-[180px] flex-1" />
              <Button variant="secondary" disabled={busy || !text.trim()} onClick={takeLink}>{busy ? "Reading…" : "Use link"}</Button>
              <Button variant="secondary" disabled={busy} onClick={() => file.current?.click()}>Upload image</Button>
            </div>
            <p className="mt-2 text-sm text-quiet">For a month of different designs, use a screenshot of a whole Instagram page, or pick several pictures at once.</p>
            {aiOn && <p className="mt-2 text-sm text-quiet">The picture is sent to Claude, which reads its style.</p>}
          </>
        )}
        <input ref={file} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Inspiration image" data-testid="inspiration" onChange={(e) => { const f = [...(e.target.files ?? [])]; if (f.length) void apply(f, cleanLink(text)); e.target.value = ""; }} />
        {ai.error && reference && !reference.close && <p role="alert" className="mt-3 text-sm font-medium">{ai.error.message} The browser’s own reading is in use.</p>}
        {profile && (
          <div role="alert" className="mt-3 rounded-card bg-black p-4 text-white sm:p-5">
            <p className="font-display text-[20px] font-semibold leading-tight">Use the whole page, with one screenshot</p>
            <p className="mt-2 text-[15px]">Instagram doesn’t let other sites read a profile. A screenshot of its grid gives us every post at once, and your month takes turns with all of them.</p>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-[15px]"><li>Open the page and scroll until you see two or three full rows.</li><li>Take a screenshot.</li><li>Paste it here, or upload it.</li></ol>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={profile} target="_blank" rel="noopener noreferrer" className={buttonClass("yellow")}>Open the page</a>
              <Button variant="secondary" onClick={() => file.current?.click()}>Upload screenshot</Button>
            </div>
          </div>
        )}
        {note && <p role="alert" className="mt-3 rounded-card bg-black px-4 py-3 text-[15px] font-medium text-white">{note}</p>}
      </div>

      {wantsPhoto && (
        <div className="mt-4">
          <p className="mb-2 font-semibold">Photo in your designs</p>
          <PhotoButton photo={brand.photo ?? null} fallback={brand.headshot ? "This style has a place for a photo. It uses your headshot until you add one." : "This style has a place for a photo. Until you add one, a plain shape takes its place."} onChange={(photo) => onChange({ photo })} />
        </div>
      )}

      {!set && <details className="mt-4 rounded-card border border-hair px-4 py-3">
        <summary className="cursor-pointer font-semibold">Adjust the layout</summary>
        <div className="mt-3 flex flex-col gap-5 sm:flex-row">
          <div aria-hidden className="w-[150px] shrink-0 self-start overflow-hidden rounded-[8px] border border-hair"><SlideDesign brand={drawable} slides={[SAMPLE]} preview /></div>
          <div className="min-w-0 flex-1 space-y-3">
            {CHOICES.map((c) => (
              <div key={c.key} role="group" aria-label={c.label}>
                <p className="mb-1.5 text-sm text-quiet">{c.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {c.options.map(([v, label]) => {
                    const on = (look[c.key] ?? DEFAULTS[c.key as keyof typeof DEFAULTS]) === v;
                    return <button key={v} type="button" aria-pressed={on} onClick={() => onChange({ look: { ...look, [c.key]: v } as Look })} className={`h-9 rounded-full border px-3.5 text-sm font-medium ${chosen(on, big)}`}>{label}</button>;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </details>}

      <div className="mt-5">
        <p className="mb-2 font-semibold">What should come with your posts?</p>
        <VisualPicker label="What should come with your posts?" value={brand.visual ?? "design"} onChange={(visual) => onChange({ visual })} />
        <p className="mt-2 text-sm text-quiet">You can change it on any single post.</p>
      </div>

      <p className="mt-5 font-semibold">Or start with one of these</p>
      <div role="radiogroup" aria-label="Built-in styles" className="mt-2 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4">
        {LOOKS.map((l) => (
          <label key={l.id} className="group block">
            <input type="radio" name="look" value={l.id} checked={look.id === l.id} onChange={() => onChange({ look: lookNamed(l.id), ...(fresh && { colors: { ...l.colors } }) })} className="peer sr-only" />
            <span aria-hidden className="block overflow-hidden rounded-[10px] border border-hair ring-offset-2 peer-checked:ring-3 peer-checked:ring-brand group-hover:border-black peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4">
              <SlideDesign brand={{ ...drawable, look: lookNamed(l.id), ...(fresh && { colors: l.colors }) }} slides={[SAMPLE]} preview />
            </span>
            <span className="mt-2 block text-sm font-semibold leading-tight">{l.name}</span>
            <span className="block text-[13px] leading-tight text-quiet">{l.note}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

/** A set of styles: each post that was read, next to the design it became. */
function StyleSet({ reference, brand, on, busy, reading, onChange, onReplace, onRemove }: { reference: Reference; brand: Brand; on: boolean; busy: boolean; reading: boolean; onChange: (c: Partial<Brand>) => void; onReplace: () => void; onRemove: () => void }) {
  const set = reference.set!;
  const keep = reference.keepColors ?? false;
  const colors = (keepColors: boolean) => onChange({ reference: { ...reference, keepColors }, colors: keepColors ? reference.own.colors : reference.colors });
  const drop = (i: number) => {
    const left = set.filter((_, n) => n !== i);
    onChange({ reference: { ...reference, ...left[0], set: left }, look: left[0].look, ...(!keep && { colors: left[0].colors }) });
  };
  return (
    <div>
      <p className="font-semibold">{on ? `${set.length} styles, shared over your posts` : `${set.length} styles, not in use`}</p>
      <p className="mt-0.5 text-sm text-quiet" aria-live="polite">{reading ? "Claude is looking closer at them…" : "Left is what you brought, right is your design. Leave out any you don’t like."}</p>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {set.map((s, i) => (
          <li key={s.image.slice(-40) + i} className="rounded-[10px] border border-hair bg-white p-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- a data URL from the user’s own browser */}
              <img src={s.image} alt={`Post ${i + 1} you brought`} className="aspect-4/5 w-full rounded-[6px] object-cover" />
              <div aria-hidden className="overflow-hidden rounded-[6px]"><SlideDesign brand={{ ...brand, look: keep ? { ...s.look, ink: null } : s.look, colors: keep ? brand.colors : s.colors, font: s.font ?? brand.font }} slides={[SAMPLE]} preview /></div>
            </div>
            <button type="button" disabled={busy || set.length < 3} onClick={() => drop(i)} aria-label={`Leave out style ${i + 1}`} className="mt-1 min-h-8 w-full text-[13px] font-medium hover:underline disabled:opacity-40">Leave out</button>
          </li>
        ))}
      </ul>
      <div role="group" aria-label="Colors" className="mt-3 flex flex-wrap gap-1.5">
        {([[false, "Their colors"], [true, "My own colors"]] as const).map(([v, label]) => <button key={label} type="button" aria-pressed={keep === v} onClick={() => colors(v)} className={`h-9 rounded-full border px-3.5 text-sm font-medium ${chosen(keep === v, false)}`}>{label}</button>)}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
        {!on && <button type="button" onClick={() => onChange({ look: reference.look })} className="underline underline-offset-4">Use them</button>}
        <button type="button" disabled={busy} onClick={onReplace} className="underline underline-offset-4">Change</button>
        <button type="button" disabled={busy} onClick={onRemove} className="underline underline-offset-4">Remove</button>
      </div>
    </div>
  );
}
