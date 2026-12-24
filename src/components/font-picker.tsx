"use client";

import { useEffect, useRef, useState } from "react";
import { ensureFont, fontOf, googleFonts, googleId, type GoogleFont } from "@/lib/fonts";
import { FONTS } from "@/lib/options";
import { FONT_IDS, type FontId } from "@/lib/types";
import { chosen, type A11y } from "./brand-form";

const KINDS = [["", "All"], ["s", "Sans"], ["r", "Serif"], ["d", "Display"], ["h", "Handwriting"], ["m", "Mono"]] as const;
const NOTE: Record<string, string> = { s: "Sans", r: "Serif", d: "Display", h: "Handwriting", m: "Mono" };
const PAGE = 24;

/** Loads only the letters needed to show each name, for one page of fonts at a time. */
const shown = new Set<string>();
function preview(fonts: GoogleFont[]) {
  const fresh = fonts.filter(([f]) => !shown.has(f));
  if (!fresh.length) return;
  fresh.forEach(([f]) => shown.add(f));
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css?family=${fresh.map(([f, , w]) => encodeURIComponent(f) + (w ? `:${w.split(",")[0]}` : "")).join("%7C")}&text=${encodeURIComponent([...new Set(fresh.map(([f]) => f).join(""))].join(""))}&display=swap`;
  document.head.append(link);
}

/** Every family on Google Fonts, with the bundled ones first. */
export function FontPicker({ a11y, value, big, onPick }: { a11y: A11y; value: FontId; big: boolean; onPick: (id: FontId) => void }) {
  const [all, setAll] = useState<GoogleFont[] | null>(null);
  const [find, setFind] = useState("");
  const [kind, setKind] = useState("");
  const [count, setCount] = useState(PAGE);
  const [state, setState] = useState<"" | "loading" | "failed">("");
  const list = useRef<HTMLDivElement>(null);
  const picking = useRef<FontId>(value);

  useEffect(() => {
    let live = true;
    googleFonts().then((f) => live && setAll(f), () => live && setAll([]));
    return () => { live = false; };
  }, []);

  const words = find.trim().toLowerCase();
  const matches = (all ?? []).filter(([f, k]) => (!kind || k === kind) && f.toLowerCase().includes(words));
  // Names that start with the search come first.
  if (words) matches.sort((a, b) => Number(b[0].toLowerCase().startsWith(words)) - Number(a[0].toLowerCase().startsWith(words)));
  const page = matches.slice(0, count);
  const names = page.map(([f]) => f).join();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- names covers the page
  useEffect(() => preview(page), [names]);

  const reset = () => {
    setCount(PAGE);
    list.current?.scrollTo({ top: 0 });
  };
  async function pick(id: FontId) {
    picking.current = id;
    onPick(id);
    setState("loading");
    const ok = await ensureFont(id);
    if (picking.current === id) setState(ok ? "" : "failed");
  }

  const row = (id: FontId, name: string, family: string, note: string) => (
    <button key={id} type="button" aria-pressed={value === id} onClick={() => pick(id)} className={`flex w-full items-center justify-between gap-4 rounded-card border px-4 py-2.5 text-left focus-visible:-outline-offset-2 ${chosen(value === id, big)}`}>
      <span className="min-w-0 truncate text-[24px] leading-[1.35]" style={{ fontFamily: family }}>{name}</span>
      <span className="shrink-0 text-sm">{note}</span>
    </button>
  );
  const browsing = !words && !kind;

  return (
    <div role="group" {...a11y} aria-invalid={undefined} className={big ? "rounded-panel bg-white p-3 text-black sm:p-4" : ""}>
      <input type="search" aria-label="Search fonts" value={find} placeholder={all ? `Search ${all.length.toLocaleString("en")} Google Fonts` : "Search Google Fonts"} onChange={(e) => { setFind(e.target.value); reset(); }} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className="field" />
      <div role="group" aria-label="Kind of font" className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto py-1">
        {KINDS.map(([k, label]) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); reset(); }} className={`h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium focus-visible:-outline-offset-2 ${chosen(kind === k, big)}`}>{label}</button>)}
      </div>
      <p role="status" className="py-1.5 text-sm">Your font: <span className="font-semibold">{fontOf(value).name}</span>{state === "loading" ? ", loading" : ""}{state === "failed" ? ". Google Fonts can’t be reached right now, so designs use Inter until it can." : ""}</p>
      <div ref={list} data-testid="fonts" onScroll={(e) => { const el = e.currentTarget; if (count < matches.length && el.scrollHeight - el.scrollTop - el.clientHeight < 300) setCount((n) => n + PAGE); }} className="h-[340px] space-y-1.5 overflow-y-auto overscroll-contain rounded-card border border-hair p-1.5">
        {browsing && FONT_IDS.map((id) => row(id, FONTS[id].name, FONTS[id].heading, FONTS[id].note))}
        {page.map((f) => row(googleId(f), f[0], `'${f[0]}', 'Inter Variable'`, NOTE[f[1]] ?? ""))}
        {!all && <p className="p-3 text-sm text-quiet">Loading the list</p>}
        {all && !matches.length && !browsing && <p className="p-3 text-sm text-quiet">{all.length ? "No font matches. Try part of the name." : "The list couldn’t be loaded. Reload the page to try again."}</p>}
      </div>
    </div>
  );
}
