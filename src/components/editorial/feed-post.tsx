"use client";

import { useState } from "react";
import { curly } from "@/lib/typography";
import type { Brand, PlanPost, Workspace } from "@/lib/types";
import { brandFor, designOf, slidesOf } from "@/lib/slides";
import { visualOf } from "@/lib/prompt";
import { SlideDesign } from "../slide-design";
import { Portrait } from "../ui";

/** The design that goes with a post, in the user's own brand. Text posts have none, carousels show their cover. */
export function PostVisual({ ws, post }: { ws: Workspace; post: PlanPost }) {
  const brand = brandFor(ws, post);
  if (visualOf(ws.brand, post) !== "design") return null;
  if (post.format === "carousel") return <SlideDesign brand={brand} slides={slidesOf(post)} />;
  if (post.format === "image") return <SlideDesign brand={brand} slides={[designOf(post)]} />;
  return (
    <div className="@container relative">
      <SlideDesign brand={brand} slides={[{ layout: "quote", title: post.hook || "Your hook goes here", body: "" }]} />
      <span className="absolute right-[7cqw] bottom-[7cqw] grid size-[17cqw] place-items-center rounded-full bg-black text-white">
        <svg viewBox="0 0 24 24" className="size-[45%]" fill="currentColor" aria-hidden><path d="M8 5.2v13.6L19 12z" /></svg>
      </span>
    </div>
  );
}

/** Every slide, side by side, scrolled the way readers swipe. */
export function SwipeSlides({ ws, post }: { ws: Workspace; post: PlanPost }) {
  const brand = brandFor(ws, post);
  const slides = slidesOf(post);
  return (
    <div tabIndex={0} role="group" aria-label={`Carousel, ${slides.length} slides`} className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto bg-[#e9ecf4]">
      {slides.map((_, i) => <div key={i} className="w-[86%] shrink-0 snap-center first:snap-start last:snap-end"><SlideDesign brand={brand} slides={slides} index={i} /></div>)}
    </div>
  );
}

const ACTIONS: [string, string][] = [
  ["Like", "M7 10.5v9H3.5v-9zM7 11l4-7.5c1.6 0 2.4 1.1 2.1 2.6L12.5 9h5.6c1.4 0 2.3 1.2 2 2.5l-1.4 6c-.3 1.2-1.2 2-2.5 2H7"],
  ["Comment", "M4 5h16v11.5h-7.5L8 20.5v-4H4zM8 9.2h8M8 12.4h5"],
  ["Repost", "M4 11V9.5A2.500 2.500 0 0 1 6.500 7H19M16 4l3 3-3 3M20 13v1.500A2.500 2.500 0 0 1 17.500 17H5M8 14l-3 3 3 3"],
  ["Send", "M20.500 3.500 3.500 10.500l6.800 3.200 3.200 6.800zM10.300 13.700l4.700-4.700"],
];

/** A feed post as readers would see it. Deliberately has no logo and no made-up reaction counts. */
export function FeedPost({ brand, hook, body, visual, folded = true, className = "" }: { brand: Brand; hook: string; body: string; visual?: React.ReactNode; folded?: boolean; className?: string }) {
  const [open, setOpen] = useState(!folded);
  return (
    <article className={`overflow-hidden bg-white text-[14px] leading-[1.45] text-[#191919] ${className}`}>
      <div className="flex items-start gap-2.5 px-4 pt-4">
        <Portrait brand={brand} className="size-12" />
        <div className="min-w-0 flex-1 leading-[1.3]">
          <p className="font-semibold">{brand.name}</p>
          <p className="truncate text-[12px] text-[#5e5e5e]">{brand.headline}</p>
          <p className="text-[12px] text-[#5e5e5e]">Now</p>
        </div>
        <svg viewBox="0 0 24 24" className="size-6 text-[#5e5e5e]" fill="currentColor" aria-hidden><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></svg>
      </div>
      <div className="px-4 py-3">
        <p>{curly(hook)}</p>
        {body && (open ? (
          <p className="mt-[1.45em] whitespace-pre-line wrap-break-word">{curly(body)}</p>
        ) : (
          <p className="mt-[1.45em] flex gap-1"><span className="truncate">{curly(body.split("\n").find(Boolean) ?? "")}</span><button type="button" onClick={() => setOpen(true)} className="shrink-0 text-[#5e5e5e] hover:underline">…more</button></p>
        ))}
        {folded && open && body && <button type="button" onClick={() => setOpen(false)} className="mt-2 text-[#5e5e5e] hover:underline">Show less</button>}
      </div>
      {visual}
      <div className="grid grid-cols-4 border-t border-[#e8e8e8] py-1.5 text-[12px] font-medium text-[#5e5e5e]" aria-hidden>
        {ACTIONS.map(([label, d]) => (
          <span key={label} className="flex flex-col items-center gap-0.5 py-1">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"><path d={d} /></svg>
            {label}
          </span>
        ))}
      </div>
    </article>
  );
}
