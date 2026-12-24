import { nextMonday } from "@/lib/dates";
import { assemblePlan, buildSlots, type PostIdea } from "@/lib/plan";
import type { Brand, PillarIdea, PostContent, Rhythm, SlideLayout, Workspace } from "@/lib/types";

type Row = [layout: SlideLayout, title: string, body: string];
/** Short form for hand-written posts. The plan already holds the first hook, so only the other two are here. */
export interface Written {
  alt: [string, string];
  caption: string;
  cta: string;
  tags: string;
  comment: string;
  design?: Row;
  slides?: Row[];
  script?: [...[title: string, say: string][], cta: string];
}

export interface SampleProfile {
  id: string;
  /** One line for the profile picker. */
  summary: string;
  brand: Brand;
  strategy: { pillars: PillarIdea[]; alternatives: PillarIdea[]; reason: string; rhythm: Rhythm };
  /** Hand-written, in posting order. Post n belongs to pillar n mod 4. */
  posts: [hook: string, angle: string, content?: PostContent][];
  written: Record<number, Written>;
}

const slide = ([layout, title, body]: Row) => ({ layout, title, body });

export function sampleIdeas(s: SampleProfile): PostIdea[] {
  return s.posts.map(([hook, angle, content], i) => {
    const w = s.written[i];
    if (content || !w) return { hook, angle, content };
    return {
      hook,
      angle,
      content: {
        hooks: [hook, ...w.alt],
        caption: w.caption,
        cta: w.cta,
        hashtags: w.tags,
        firstComment: w.comment,
        ...(w.design && { design: slide(w.design) }),
        ...(w.slides && { slides: w.slides.map(slide) }),
        ...(w.script && {
          script: {
            points: w.script.slice(0, -1).map((p) => ({ title: p[0], say: p[1] })),
            cta: w.script[w.script.length - 1] as string,
          },
        }),
      },
    };
  });
}

export function buildSample(s: SampleProfile): Workspace {
  const startDate = nextMonday();
  const pillars = s.strategy.pillars.map((p, i) => ({ ...p, id: `p${i + 1}` }));
  return {
    id: s.id,
    sample: true,
    setupDone: true,
    brand: structuredClone(s.brand),
    strategy: { ...s.strategy, pillars, startDate },
    plan: assemblePlan(startDate, [], buildSlots(startDate, s.strategy.rhythm, pillars), sampleIdeas(s)),
  };
}
