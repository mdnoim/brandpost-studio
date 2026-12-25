"use client";

import { useEffect, useRef } from "react";
import type { AiErrorBody } from "@/lib/api-types";
import { textOn } from "@/lib/color";
import { fontOf } from "@/lib/fonts";
import type { Brand, Format } from "@/lib/types";
import { buttonClass, type Variant } from "./button-class";

export function Button({ variant, className = "", ...p }: React.ComponentProps<"button"> & { variant?: Variant }) {
  return <button type="button" {...p} className={buttonClass(variant, className)} />;
}

/** Goes inside a label. */
export function Switch({ checked, onChange, disabled }: { checked: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className="relative h-8 w-14 shrink-0 rounded-full bg-quiet transition-colors after:absolute after:left-1 after:top-1 after:size-6 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-6 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-black" />
    </>
  );
}

/** Format marks, drawn as small wireframes of the thing they stand for. */
export function FormatMark({ format, className = "" }: { format: Format; className?: string }) {
  return (
    <svg viewBox="0 0 18 16" width="18" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden className={`shrink-0 ${className}`}>
      {format === "text" && <path d="M2 3h14M2 8h14M2 13h8" />}
      {format === "image" && <path d="M2.7 1.7h12.6v12.6H2.7zM5.5 5.5h7M5.5 8h4.5" />}
      {format === "carousel" && <path d="M1.7 1.7h9v12.6h-9zM13.4 3.2v9.6M16.3 4.7v6.6" />}
      {format === "video" && (
        <>
          <path d="M3.7.8h10.6v14.4H3.7z" />
          <path d="M7.4 5.4v5.2L11.4 8z" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}

const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase() || "–";
};

/**
 * The only place a headshot is drawn. Shows brand.headshot when there is one,
 * otherwise an initials portrait in the brand’s colors.
 */
export function Portrait({ brand, on, className = "size-10" }: { /** The color it sits on, so the initials portrait never blends in. */ on?: string; brand: Pick<Brand, "name" | "headshot" | "colors" | "font">; className?: string }) {
  if (brand.headshot)
    // eslint-disable-next-line @next/next/no-img-element -- data URLs from the user’s own browser
    return <img src={brand.headshot} alt={brand.name ? `Portrait of ${brand.name}` : "Your photo"} className={`aspect-square shrink-0 rounded-full object-cover ${className}`} />;
  const fill = on === brand.colors.accent ? brand.colors.main : brand.colors.accent;
  // Plain boxes and text, so exported images and videos draw it with the right font.
  return (
    <div aria-hidden className={`@container grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`} style={{ background: fill, color: textOn(fill), fontFamily: fontOf(brand.font).heading }}>
      <span className="aspect-square w-full text-center text-[42cqw] font-bold leading-[100cqw]">{initials(brand.name)}</span>
    </div>
  );
}

function untilReset(resetAt?: string) {
  if (!resetAt) return "tomorrow";
  const h = Math.ceil((Date.parse(resetAt) - Date.now()) / 3_600_000);
  return h <= 1 ? "in less than an hour" : `in about ${h} hours`;
}

export function AiNotice({ error, className = "" }: { error: AiErrorBody | null; className?: string }) {
  if (!error) return null;
  const limit = error.error === "demo_limit";
  return (
    <div role="alert" className={`rounded-card border border-black bg-white px-5 py-4 text-black ${className}`}>
      <p className="font-semibold">{limit ? "Demo limit reached" : error.error === "ai_off" ? "AI writing is off" : "That didn’t work"}</p>
      <p className="mt-0.5 text-sm text-quiet">
        {limit
          ? `Thanks for trying it out. You’ve used today’s ${error.limit} AI requests, and you’ll get more ${untilReset(error.resetAt)}. Everything you’ve made is saved, and you can keep editing it.`
          : error.message}
      </p>
    </div>
  );
}

/** Native modal: focus is trapped, Escape closes it, and focus returns to the opener. */
export function Dialog({ open, onClose, label, className, children }: { open: boolean; onClose: () => void; label: string; className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} className={className}>
      {open && children}
    </dialog>
  );
}

export function Confirm({ open, title, body, action, children, onConfirm, onClose }: { open: boolean; children?: React.ReactNode; title: string; body: string; action: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} label={title} className="m-auto w-[min(440px,calc(100vw-32px))] rounded-panel bg-white">
      <div className="p-7">
        <h2 className="text-[28px] leading-none">{title}</h2>
        <p className="mt-3 text-quiet">{body}</p>
        {children}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => { onConfirm(); onClose(); }}>{action}</Button>
        </div>
      </div>
    </Dialog>
  );
}
