"use client";

import { useEffect, useId, useRef, useState } from "react";
import { carouselPdf, download, slidePng } from "@/lib/export-media";
import { MAX_SLIDES, MIN_SLIDES, hasPlaceholder, textProblems } from "@/lib/rules";
import { BODY_HINT, brandFor, LAYOUT_LABEL, designOf, lines, slidesOf, slug, styleAt, stylesOf, surfaceOf } from "@/lib/slides";
import { lookOf } from "@/lib/looks";
import { actions } from "@/lib/store";
import { IMAGE_LAYOUTS, SLIDE_LAYOUTS, type PlanPost, type Slide, type Surface, type Workspace } from "@/lib/types";
import { useRewrite } from "@/lib/use-rewrite";
import { Arrow } from "../editorial/kit";
import { RewritePart, WriteStatus } from "../editorial/rewrite";
import { DrawPost } from "../editorial/draw";
import { PhotoButton } from "../photo-button";
import { SlideDesign } from "../slide-design";
import { Button } from "../ui";
import { EditorLayout, Section, smallButton } from "./editor";

const SURFACE_NAME: Record<Surface, string> = { main: "Main", accent: "Accent", background: "Light" };

/** Edits a carousel, or the single design of an image post. */
export function SlidesEditor({ ws, post }: { ws: Workspace; post: PlanPost }) {
  const brand = brandFor(ws, post);
  const many = post.format === "carousel";
  const slides = many ? slidesOf(post) : [designOf(post)];
  const [picked, setPicked] = useState(0);
  const at = Math.min(picked, slides.length - 1);
  const slide = slides[at];
  const [job, setJob] = useState<{ what: "pdf" | "png"; done: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const ai = useRewrite(ws);
  const strip = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    const el = strip.current?.children[at] as HTMLElement | undefined;
    if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - strip.current.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [at]);

  const save = (next: Slide[]) => actions.editContent(ws.id, post.id, many ? { slides: next } : { design: next[0] });
  const change = (x: Partial<Slide>) => save(slides.map((s, i) => (i === at ? { ...s, ...x } : s)));
  const move = (to: number) => {
    const next = [...slides];
    next.splice(to, 0, next.splice(at, 1)[0]);
    save(next);
    setPicked(to);
  };
  const add = () => {
    save([...slides.slice(0, at + 1), { layout: "point", title: "New point", body: "" }, ...slides.slice(at + 1)]);
    setPicked(at + 1);
  };
  const remove = () => {
    save(slides.filter((_, i) => i !== at));
    setPicked(Math.max(0, at - 1));
  };

  async function make(what: "pdf" | "png") {
    setJob({ what, done: 0 });
    setFailed(false);
    try {
      if (what === "pdf") download(await carouselPdf(brand, slides, post.hook, (done) => setJob({ what, done })), `${slug(brand, post)}.pdf`);
      else download(await slidePng(brand, slides, at), `${slug(brand, post)}${many ? `-${at + 1}` : ""}.png`);
    } catch (e) {
      console.error(e);
      setFailed(true);
    }
    setJob(null);
  }

  const styles = stylesOf(ws.brand);
  const usesPhoto = brand.art ? Object.values(brand.art).some((h) => typeof h === "string" && h.includes("data-photo")) : (lookOf(brand).photo ?? "none") !== "none";
  const items = lines(slide.body).length;
  const notes = [
    ...(slides.some((s) => hasPlaceholder(`${s.title} ${s.body}`)) ? ["Swap the parts in [brackets] for your own before you post."] : []),
    ...(slide.layout === "contrast" && items < 2 ? ["This layout needs two lines: before, then after."] : []),
    ...(["list", "framework"].includes(slide.layout) && items > 5 ? ["Only the first five lines are shown."] : []),
    ...(slide.layout === "tips" && items > 4 ? ["Only the first four lines are shown."] : []),
    ...(["list", "framework", "tips", "story"].includes(slide.layout) && !items ? ["Add at least one line to the text below the title."] : []),
    ...textProblems(`${slide.title}\n${slide.body}`, brand),
  ];

  return (
    <EditorLayout
      id={post.id}
      date={post.date}
      title={many ? <>Edit your<br /><span className="accent-serif">carousel</span></> : <>Edit your<br /><span className="accent-serif">design</span></>}
      stage={
        <>
          <div className="flex w-full max-w-[640px] flex-1 items-center justify-center gap-3 sm:gap-5">
            {many && <Step label="Previous slide" back disabled={at === 0} onClick={() => setPicked(at - 1)} />}
            <div className="w-full max-w-[min(440px,46dvh)] shadow-paper lg:max-w-[min(460px,52dvh)]" data-testid="artwork"><SlideDesign brand={brand} slides={slides} index={at} /></div>
            {many && <Step label="Next slide" disabled={at === slides.length - 1} onClick={() => setPicked(at + 1)} />}
          </div>
          {many && (
            <div ref={strip} role="group" aria-label="Slides" className="no-scrollbar relative mt-6 flex w-full gap-2.5 overflow-x-auto px-1 py-1.5 xl:justify-center">
              {slides.map((_, i) => (
                <button key={i} type="button" aria-label={`Slide ${i + 1}`} aria-pressed={i === at} onClick={() => setPicked(i)} className={`w-[62px] shrink-0 overflow-hidden rounded-[6px] outline-offset-2 focus-visible:outline-black ${i === at ? "ring-2 ring-black ring-offset-2 ring-offset-brand" : "opacity-85 hover:opacity-100"}`}>
                  <SlideDesign brand={brand} slides={slides} index={i} />
                </button>
              ))}
            </div>
          )}
        </>
      }
    >
      <Section
        title={many ? `Slide ${at + 1} of ${slides.length}` : "Text"}
        action={many && (
          <>
            <button type="button" className={smallButton} disabled={at === 0} onClick={() => move(at - 1)} aria-label="Move slide earlier"><Arrow back className="size-4" /></button>
            <button type="button" className={smallButton} disabled={at === slides.length - 1} onClick={() => move(at + 1)} aria-label="Move slide later"><Arrow className="size-4" /></button>
            <button type="button" className={smallButton} disabled={slides.length >= MAX_SLIDES} onClick={add}>Add slide</button>
            <button type="button" className={smallButton} disabled={slides.length <= MIN_SLIDES} onClick={remove}>Delete</button>
          </>
        )}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor={`${id}t`} className="mb-1.5 block text-sm font-medium">Title</label>
            <textarea id={`${id}t`} rows={2} maxLength={140} value={slide.title} onChange={(e) => change({ title: e.target.value.replace(/\n/g, " ") })} className="field field-sizing-content resize-none" />
          </div>
          {slide.layout !== "quote" && (
            <div>
              <label htmlFor={`${id}b`} className="block text-sm font-medium">Text</label>
              <p id={`${id}h`} className="mb-1.5 text-sm text-quiet">{BODY_HINT[slide.layout]}</p>
              <textarea id={`${id}b`} aria-describedby={`${id}h`} rows={3} maxLength={260} value={slide.body} onChange={(e) => change({ body: e.target.value })} className="field field-sizing-content resize-none" />
            </div>
          )}
          {notes.length > 0 && <ul role="status" className="space-y-1 text-sm font-medium">{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
          {many && <p className="text-sm text-quiet">A carousel here has {MIN_SLIDES} to {MAX_SLIDES} slides.</p>}
        </div>
      </Section>

      <DrawPost ws={ws} post={post} />

      {!brand.art && <Section title="Layout">
        <div role="radiogroup" aria-label="Layout" className={`grid grid-cols-3 gap-3 ${many ? "sm:grid-cols-6" : "sm:grid-cols-5"}`}>
          {(many ? SLIDE_LAYOUTS : IMAGE_LAYOUTS).map((l) => (
            <label key={l} className="group block">
              <input type="radio" name="layout" value={l} checked={slide.layout === l} onChange={() => change({ layout: l, on: undefined })} className="peer sr-only" />
              <span aria-hidden className="block overflow-hidden rounded-[8px] border border-hair peer-checked:border-black peer-checked:ring-2 peer-checked:ring-brand group-hover:border-black peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-black">
                <SlideDesign brand={{ ...brand, art: null }} slides={slides.map((s, i) => (i === at ? { ...s, layout: l, on: slide.layout === l ? s.on : undefined } : s))} index={at} />
              </span>
              <span className={`mt-1.5 block text-[13px] leading-tight ${slide.layout === l ? "font-semibold" : "text-quiet"}`}>{LAYOUT_LABEL[l]}</span>
            </label>
          ))}
        </div>
      </Section>}

      {!brand.art && slide.layout !== "contrast" && (
        <Section title="Background">
          <div role="radiogroup" aria-label="Background" className="flex flex-wrap gap-2">
            {(["main", "accent", "background"] as const).map((x) => (
              <label key={x} className={`flex h-12 items-center gap-2.5 rounded-full border pl-2 pr-5 text-[15px] font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${surfaceOf(slides, at, brand) === x ? "border-black bg-black text-white" : "border-hair hover:border-black"}`}>
                <input type="radio" name="surface" checked={surfaceOf(slides, at, brand) === x} onChange={() => change({ on: x })} className="sr-only" />
                <span aria-hidden className="size-8 rounded-full border border-hair" style={{ background: brand.colors[x] }} />{SURFACE_NAME[x]}
              </label>
            ))}
          </div>
        </Section>
      )}

      {styles && (
        <Section title="Style" action={post.style != null && <button type="button" className={smallButton} onClick={() => actions.setPostStyle(ws.id, post.id, null)}>Take turns again</button>}>
          <div role="group" aria-label="Style" className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
            {styles.map((_, i) => (
              <button key={i} type="button" aria-label={`Style ${i + 1}`} aria-pressed={!post.art && styleAt(ws, post) === i} onClick={() => actions.setPostStyle(ws.id, post.id, i)} className={`overflow-hidden rounded-[8px] border border-hair ring-offset-2 ${!post.art && styleAt(ws, post) === i ? "ring-3 ring-brand" : "hover:border-black"}`}>
                <SlideDesign brand={brandFor(ws, { ...post, style: i, art: null })} slides={slides} index={0} preview />
              </button>
            ))}
          </div>
        </Section>
      )}

      {usesPhoto && (
        <Section title="Photo">
          <PhotoButton photo={post.photo ?? null} fallback={ws.brand.photo ? "This design uses your brand photo." : "This design uses your headshot."} onChange={(photo) => actions.setPostPhoto(ws.id, post.id, photo)} />
        </Section>
      )}

      <Section title="Download" action={<RewritePart ai={ai} post={post} part={many ? "slides" : "design"} />}>
        <div className="flex flex-wrap gap-3">
          {many && <Button disabled={!!job} onClick={() => make("pdf")}>{job?.what === "pdf" ? `Drawing slide ${Math.min(job.done + 1, slides.length)} of ${slides.length}` : "Download PDF"}</Button>}
          <Button variant={many ? "secondary" : "primary"} disabled={!!job} onClick={() => make("png")}>{job?.what === "png" ? "Drawing…" : many ? "This slide as PNG" : "Download PNG"}</Button>
        </div>
        <p className="mt-3 max-w-[46ch] text-sm text-quiet">{many ? "On LinkedIn, start a post, choose “Add a document” and pick the PDF." : "1080 by 1350 pixels, ready for the feed."}</p>
        {failed && <p role="alert" className="mt-3 text-sm font-medium">The file couldn’t be made. Try again, or use a current version of Chrome, Edge or Safari.</p>}
        <WriteStatus ai={ai} className="mt-4" />
      </Section>
    </EditorLayout>
  );
}

function Step({ label, back, ...p }: { label: string; back?: boolean; disabled: boolean; onClick: () => void }) {
  return <button type="button" aria-label={label} {...p} className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-black hover:bg-black hover:text-white focus-visible:outline-black disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-black"><Arrow back={back} className="size-5" /></button>;
}
