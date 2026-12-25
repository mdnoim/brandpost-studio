"use client";

import { useRef, useState } from "react";
import { contrast, isHex } from "@/lib/color";
import { prepareHeadshot } from "@/lib/image";
import { AIM_LABEL, AUDIENCE_LABEL, PALETTES, ROLE_LABEL, TONE_LABEL } from "@/lib/options";
import { AIMS, AUDIENCES, ROLES, TONES, type Brand, type BrandColors } from "@/lib/types";
import { FontPicker } from "./font-picker";
import { Inspiration } from "./inspiration";
import { Button, Portrait } from "./ui";

export type BrandKey = keyof Brand;
export type Errors = Partial<Record<BrandKey, string>>;

export const FIELD: Record<BrandKey, { label: string; hint?: string }> = {
  role: { label: "Your role", hint: "Pick the closest one. It sets who your posts sound like and what they talk about." },
  name: { label: "Name", hint: "As it appears on your profile." },
  headline: { label: "Headline", hint: "What you do and who it’s for. A rough one is fine." },
  industry: { label: "Industry or niche", hint: "The narrower, the better the posts." },
  audiences: { label: "Who you want to reach", hint: "Pick all that apply." },
  audienceNote: { label: "Describe them (optional)", hint: "Job, size of company, what’s on their mind." },
  aim: { label: "Your main aim", hint: "Pick the one that matters most this month." },
  offer: { label: "Offer or company", hint: "Only facts you add here can appear in your posts." },
  tone: { label: "Tone", hint: "Pick the line you could have written." },
  words: { label: "Three words that describe you", hint: "The words a colleague would use." },
  examples: { label: "Posts you like (optional)", hint: "Paste up to three, yours or someone else’s. They guide the style and are never copied." },
  look: { label: "Design style", hint: "Bring a design you like, or start with one of ours. You can change it any time." },
  reference: { label: "Reference" },
  visual: { label: "With the words" },
  art: { label: "Drawing" },
  photo: { label: "Design photo" },
  colors: { label: "Brand colors", hint: "Used on every post, carousel and video design." },
  font: { label: "Heading font", hint: "The one your designs will speak in. Search every font on Google Fonts." },
  headshot: { label: "Headshot (optional)", hint: "Without one, your designs use your initials. The photo stays in this browser." },
};

export function validate(b: Brand): Errors {
  const e: Errors = {};
  if (!b.role) e.role = "Pick a role to go on.";
  if (!b.name.trim()) e.name = "Add your name.";
  if (!b.headline.trim()) e.headline = "Add a headline. A rough one is fine.";
  if (!b.industry.trim()) e.industry = "Add your industry or niche.";
  if (!b.audiences.length) e.audiences = "Pick at least one group.";
  if (!b.aim) e.aim = "Pick your main aim.";
  if (!b.offer.trim()) e.offer = "Add your offer or company.";
  if (!b.tone) e.tone = "Pick the tone closest to yours.";
  if (b.words.some((w) => !w.trim())) e.words = "Add all three words.";
  if (!Object.values(b.colors).every(isHex)) e.colors = "Colors need six characters, such as #0F4C52.";
  return e;
}

interface Props {
  field: BrandKey;
  brand: Brand;
  error?: string;
  /** Large controls, for the one-question-per-screen setup. */
  big?: boolean;
  onChange: (c: Partial<Brand>) => void;
  /** Called when someone picks a single answer directly, not while they move through the options with arrow keys. */
  onCommit?: () => void;
}

const PLACEHOLDER = {
  name: "First and last name",
  headline: "I help family-run hotels fill midweek rooms",
  industry: "Independent hotels",
  audienceNote: "Owners who still handle bookings themselves",
};
const focusRing = "has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-black";
/** On the blue setup pages the picked answer is yellow. On white pages it is black. */
export const chosen = (on: boolean, big = false) => (on ? (big ? "border-yellow bg-yellow text-black" : "border-black bg-black text-white") : "border-hair bg-white text-black hover:border-black");

/** One brand setting. The setup and the Brand page share these, so they can never drift apart. */
export function BrandField({ field, brand: b, error, big = false, onChange, onCommit }: Props) {
  const describedBy = [FIELD[field].hint && `${field}-hint`, error && `${field}-error`].filter(Boolean).join(" ") || undefined;
  const a11y = { "aria-label": FIELD[field].label, "aria-invalid": error ? (true as const) : undefined, "aria-describedby": describedBy };
  const size = big ? "field-big" : "";

  switch (field) {
    case "name":
    case "headline":
    case "industry":
    case "audienceNote": {
      const large = big && field !== "audienceNote";
      return <input id={field} {...a11y} className={`field ${large ? size : ""}`} maxLength={280} value={b[field]} placeholder={PLACEHOLDER[field]} autoComplete={field === "name" ? "name" : "off"} onChange={(e) => onChange({ [field]: e.target.value })} />;
    }
    case "offer":
      return <textarea id={field} {...a11y} className={`field field-sizing-content resize-none ${size}`} rows={3} maxLength={600} value={b.offer} placeholder="A six-week pricing review for hotels with under 40 rooms" onChange={(e) => onChange({ offer: e.target.value })} />;
    case "role":
      return <Pills a11y={a11y} big={big} name={field} options={ROLES.map((r) => [r, ROLE_LABEL[r]])} value={b.role ? [b.role] : []} onPick={(role) => onChange({ role })} onCommit={onCommit} />;
    case "aim":
      return <Pills a11y={a11y} big={big} name={field} options={AIMS.map((x) => [x, AIM_LABEL[x]])} value={b.aim ? [b.aim] : []} onPick={(aim) => onChange({ aim })} />;
    case "audiences":
      return <Pills a11y={a11y} big={big} multiple name={field} options={AUDIENCES.map((x) => [x, AUDIENCE_LABEL[x]])} value={b.audiences} onPick={(x) => onChange({ audiences: b.audiences.includes(x) ? b.audiences.filter((y) => y !== x) : [...b.audiences, x] })} />;
    case "tone":
      return (
        <div role="radiogroup" {...a11y} className="grid gap-2">
          {TONES.map((t) => (
            <label key={t} className={`flex items-baseline gap-x-5 rounded-card border px-5 py-3.5 max-sm:flex-col ${focusRing} ${chosen(b.tone === t, big)}`}>
              <input type="radio" name="tone" className="sr-only" checked={b.tone === t} onChange={() => onChange({ tone: t })} />
              <span className={`w-[100px] shrink-0 font-display font-semibold tracking-[-0.012em] ${big ? "text-[21px]" : "text-[17px]"}`}>{TONE_LABEL[t].name}</span>
              <span>{TONE_LABEL[t].example}</span>
            </label>
          ))}
        </div>
      );
    case "words":
      return (
        <div role="group" {...a11y} aria-invalid={undefined} className="grid gap-2 sm:grid-cols-3">
          {b.words.map((w, i) => (
            <input key={i} aria-label={`Word ${i + 1}`} aria-invalid={error && !w.trim() ? true : undefined} className={`field ${size}`} maxLength={30} value={w} placeholder={["calm", "curious", "dry"][i]} onChange={(e) => onChange({ words: b.words.map((x, j) => (j === i ? e.target.value : x)) as Brand["words"] })} />
          ))}
        </div>
      );
    case "examples":
      return (
        <div role="group" {...a11y} className="space-y-2">
          {b.examples.map((x, i) => (
            <textarea key={i} aria-label={`Example post ${i + 1}`} className="field" rows={x ? 5 : 2} maxLength={3000} value={x} placeholder={`Post ${i + 1}`} onChange={(e) => onChange({ examples: b.examples.map((y, j) => (j === i ? e.target.value : y)) as Brand["examples"] })} />
          ))}
        </div>
      );
    case "colors":
      return <Colors a11y={a11y} b={b} big={big} onChange={onChange} />;
    case "font":
      return <FontPicker a11y={a11y} value={b.font} big={big} onPick={(font) => onChange({ font })} />;
    case "look":
      return <Inspiration a11y={a11y} brand={b} big={big} onChange={onChange} />;
    case "reference":
    case "photo":
    case "visual":
    case "art":
      return null;
    case "headshot":
      return <Headshot b={b} big={big} onChange={onChange} />;
  }
}

export type A11y = { "aria-label": string; "aria-describedby"?: string; "aria-invalid"?: true };

function Pills<T extends string>({ a11y, name, options, value, big, multiple = false, onPick, onCommit }: { a11y: A11y; name: string; options: [T, string][]; value: T[]; big: boolean; multiple?: boolean; onPick: (v: T) => void; onCommit?: () => void }) {
  return (
    <div role={multiple ? "group" : "radiogroup"} {...a11y} aria-invalid={multiple ? undefined : a11y["aria-invalid"]} className={`flex flex-wrap ${big ? "gap-2.5 sm:gap-3" : "gap-2"}`}>
      {options.map(([v, label]) => (
        <label key={v} onClick={(e) => { if (onCommit && !(e.target instanceof HTMLInputElement)) onCommit(); }} className={`flex items-center rounded-full border font-medium transition-colors ${big ? "h-14 px-6 font-display text-[21px] tracking-[-0.012em] sm:h-[68px] sm:px-8 sm:text-[27px]" : "h-11 px-5"} ${focusRing} ${chosen(value.includes(v), big)}`}>
          <input type={multiple ? "checkbox" : "radio"} name={name} checked={value.includes(v)} onChange={() => onPick(v)} className="sr-only" />
          {label}
        </label>
      ))}
    </div>
  );
}

const COLOR_ROLES: [keyof BrandColors, string, string][] = [
  ["main", "Main", "Backgrounds and large blocks"],
  ["accent", "Accent", "Marks, highlights, initials"],
  ["background", "Light", "Quiet slides and pages"],
];

function Colors({ a11y, b, big, onChange }: { a11y: A11y; b: Brand; big: boolean; onChange: Props["onChange"] }) {
  const set = (k: keyof BrandColors, v: string) => onChange({ colors: { ...b.colors, [k]: v } });
  const valid = Object.values(b.colors).every(isHex);
  const close = valid && contrast(b.colors.main, b.colors.background) < 3 && contrast(b.colors.accent, b.colors.background) < 3;
  return (
    <div role="group" {...a11y} aria-invalid={undefined}>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {PALETTES.map((p) => {
          const on = COLOR_ROLES.every(([k]) => p.colors[k].toLowerCase() === b.colors[k].toLowerCase());
          return (
            <button key={p.name} type="button" aria-pressed={on} onClick={() => onChange({ colors: { ...p.colors } })} className={`rounded-card border p-1.5 pb-2 text-center ${chosen(on, big)}`}>
              <span className="flex h-14 overflow-hidden rounded-[9px] ring-1 ring-black/10">
                <span className="flex-3" style={{ background: p.colors.main }} />
                <span className="flex-1" style={{ background: p.colors.accent }} />
                <span className="flex-2" style={{ background: p.colors.background }} />
              </span>
              <span className="mt-1.5 block text-sm font-medium">{p.name}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 divide-y divide-hair rounded-panel border border-hair bg-white px-4 text-black sm:px-5">
        {COLOR_ROLES.map(([k, label, note]) => (
          <div key={k} className="flex items-center gap-4 py-3">
            <input type="color" aria-label={`${label} color picker`} value={isHex(b.colors[k]) ? b.colors[k] : "#000000"} onChange={(e) => set(k, e.target.value.toUpperCase())} className="swatch size-11 shrink-0" />
            <span className="min-w-0 flex-1 leading-snug"><span className="block font-semibold">{label}</span><span className="block text-sm text-quiet">{note}</span></span>
            <input aria-label={`${label} color code`} aria-invalid={!isHex(b.colors[k]) || undefined} value={b.colors[k]} maxLength={7} spellCheck={false} onChange={(e) => set(k, e.target.value)} className="field !w-[116px] tabular-nums" />
          </div>
        ))}
      </div>
      {close && <p className="mt-2 text-sm">These colors are close in brightness. Shapes may be hard to see on light slides.</p>}
    </div>
  );
}

function Headshot({ b, big, onChange }: { b: Brand; big: boolean; onChange: Props["onChange"] }) {
  const file = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  async function pick(f?: File) {
    if (!f) return;
    setError("");
    try {
      onChange({ headshot: await prepareHeadshot(f) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "That photo couldn’t be opened.");
    }
  }
  return (
    <div>
      <div className={`flex flex-wrap items-center gap-4 ${big ? "rounded-panel bg-white p-5 text-black sm:gap-6 sm:p-6" : ""}`}>
        <Portrait brand={safeBrand(b)} className={big ? "size-28 sm:size-36" : "size-20"} />
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Headshot file" data-testid="headshot" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        <Button variant={big ? "dark" : "secondary"} onClick={() => file.current?.click()}>{b.headshot ? "Change photo" : "Upload photo"}</Button>
        {b.headshot && <Button variant="link" onClick={() => onChange({ headshot: null })}>Remove</Button>}
      </div>
      {error && <p role="alert" className="mt-3 font-semibold">{error}</p>}
    </div>
  );
}

/** Keeps previews drawable while a color code is half typed. */
export function safeBrand(b: Brand): Brand {
  const colors = Object.fromEntries(Object.entries(b.colors).map(([k, v]) => [k, isHex(v) ? v : "#D8D8D8"])) as unknown as BrandColors;
  return { ...b, colors };
}
