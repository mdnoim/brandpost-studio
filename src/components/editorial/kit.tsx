"use client";

import { useEffect, useRef, useState } from "react";
import { FORMAT_LABEL } from "@/lib/options";
import type { Format } from "@/lib/types";

export function Arrow({ className = "size-6", back = false }: { className?: string; back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`${back ? "rotate-180" : ""} ${className}`}>
      <path d="M4 12h15.5M13 5.5l6.5 6.5-6.5 6.5" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display text-[20px] font-semibold leading-none tracking-[-0.022em] text-black ${className}`}>
      Brandpost <span className="font-serif text-[1.2em] font-normal italic tracking-[-0.008em]">Studio</span>
    </span>
  );
}

const CHIP = {
  white: "border-hair bg-white text-black",
  black: "border-black bg-black text-white",
  line: "border-black/25 text-black",
};
export function Chip({ tone = "white", className = "", children }: { tone?: keyof typeof CHIP; className?: string; children: React.ReactNode }) {
  return <span className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[13px] font-medium leading-none ${CHIP[tone]} ${className}`}>{children}</span>;
}

export function FormatTag({ format, className = "" }: { format: Format; className?: string }) {
  return <span className={`inline-flex h-6 items-center rounded-full bg-tint px-2.5 text-[12px] font-medium leading-none text-black ${className}`}>{FORMAT_LABEL[format].replace(" post", "")}</span>;
}

export function CopyButton({ text, label = "Copy", what, solid = false }: { text: string; label?: string; what: string; solid?: boolean }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    let next: typeof state = "done";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = "failed";
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  }
  return (
    <button
      type="button"
      onClick={copy}
      disabled={!text.trim()}
      aria-label={state === "idle" ? `${label} ${what}` : undefined}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-medium transition-colors disabled:opacity-40 ${solid ? "h-12 border-brand bg-brand px-6 !font-semibold text-black hover:border-black" : "h-9 border-hair bg-white px-4 text-sm text-black hover:border-black"}`}
    >
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Couldn’t copy" : label}</span>
    </button>
  );
}
