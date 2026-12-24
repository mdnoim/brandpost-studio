import { addDays, weekdayIndex } from "./dates";
import type { Format, Part, Pillar, Plan, PlanPost, PostContent, Rhythm } from "./types";

export const PLAN_DAYS = 30;
export const WEEK_NAMES = ["one", "two", "three", "four", "five", "six"];
/** Monday-to-Sunday weeks that cover the plan. */
export function weeksOf(startDate: string): string[][] {
  const last = addDays(startDate, PLAN_DAYS - 1);
  const weeks: string[][] = [];
  for (let d = addDays(startDate, -weekdayIndex(startDate)); d <= last; d = addDays(d, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(d, i)));
  return weeks;
}

export interface Slot {
  date: string;
  format: Format;
  pillarId: string;
}
export interface PostIdea {
  hook: string;
  angle: string;
  content?: PostContent;
}

/** Turns the weekly rhythm into dated slots and rotates the pillars evenly through them. */
export function buildSlots(startDate: string, rhythm: Rhythm, pillars: Pillar[]): Slot[] {
  const slots: Slot[] = [];
  for (let i = 0; i < PLAN_DAYS; i++) {
    const date = addDays(startDate, i);
    const format = rhythm[weekdayIndex(date)];
    if (format) slots.push({ date, format, pillarId: pillars[slots.length % pillars.length].id });
  }
  return slots;
}

export const partsFor = (f: Format): Part[] => [
  "hook", "caption", "cta", "hashtags", "firstComment",
  ...(f === "image" ? (["design"] as const) : f === "carousel" ? (["slides"] as const) : f === "video" ? (["script"] as const) : []),
];
/** Parts the AI may write without touching anything the user changed. */
export const openParts = (p: PlanPost) => partsFor(p.format).filter((x) => !p.edited.includes(x));

/** A post the user has touched is theirs. Rebuilding keeps it whole. */
export const isKept = (p: PlanPost) => p.edited.length > 0;

/** Slots that still need writing once the user's own posts are set aside. */
export function openSlots(slots: Slot[], previous: Plan | null, startDate: string) {
  const end = addDays(startDate, PLAN_DAYS - 1);
  const kept = (previous?.posts ?? []).filter((p) => isKept(p) && p.date >= startDate && p.date <= end);
  const open = [...slots];
  // Each kept post fills one slot: its own day, or if it was moved to a rest day, one from the same week.
  const onSlot = new Set(slots.map((s) => s.date));
  for (const p of [...kept].sort((a, b) => Number(onSlot.has(b.date)) - Number(onSlot.has(a.date)))) {
    let i = open.findIndex((s) => s.date === p.date);
    if (i < 0) {
      const monday = addDays(p.date, -weekdayIndex(p.date));
      const inWeek = (s: Slot) => s.date >= monday && s.date <= addDays(monday, 6);
      i = open.findIndex((s) => inWeek(s) && s.format === p.format);
      if (i < 0) i = open.findIndex(inWeek);
    }
    if (i >= 0) open.splice(i, 1);
  }
  return { kept, open };
}

export function assemblePlan(startDate: string, kept: PlanPost[], open: Slot[], ideas: PostIdea[]): Plan {
  const written = open.map<PlanPost>((s, i) => ({
    ...s,
    id: `post-${s.date}`,
    hook: ideas[i]?.hook ?? "",
    angle: ideas[i]?.angle ?? "",
    ...(ideas[i]?.content && { content: ideas[i].content }),
    edited: [],
  }));
  // A kept post may have been moved, so its id can clash with the post now written for its old date.
  const ids = new Set(kept.map((p) => p.id));
  for (const p of written) while (ids.has(p.id)) p.id += "-b";
  return { startDate, posts: [...kept, ...written].sort((a, b) => a.date.localeCompare(b.date)) };
}

/** Puts hooks that already exist onto a new schedule, matching formats first. No AI involved. */
export function reuseHooks(open: Slot[], previous: PlanPost[]): { open: Slot[]; ideas: PostIdea[] } {
  const pool = previous.filter((p) => !isKept(p) && p.hook);
  const taken: (PlanPost | undefined)[] = open.map((s) => {
    const i = pool.findIndex((p) => p.format === s.format);
    return i < 0 ? undefined : pool.splice(i, 1)[0];
  });
  const filled = taken.map((p) => p ?? pool.shift());
  return {
    open: open.map((s, i) => ({ ...s, pillarId: filled[i]?.pillarId ?? s.pillarId })),
    ideas: filled.map((p) => ({ hook: p?.hook ?? "", angle: p?.angle ?? "", content: p?.content })),
  };
}
