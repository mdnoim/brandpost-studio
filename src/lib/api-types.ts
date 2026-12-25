import { z } from "zod";
import type { LookResult } from "./look-schema";
import { AIMS, AUDIENCES, FORMATS, PARTS, ROLES, TONES, type PostContent } from "./types";
import { isIsoDate } from "./dates";

/** What the browser may send. The headshot, design photos, colors and fonts never leave the browser. */
const short = z.string().max(300);
const brand = z.object({
  role: z.enum(ROLES),
  name: short,
  headline: short,
  industry: short,
  audiences: z.array(z.enum(AUDIENCES)).max(4),
  audienceNote: short,
  aim: z.enum(AIMS),
  offer: z.string().max(600),
  tone: z.enum(TONES),
  words: z.array(z.string().max(40)).length(3),
  examples: z.array(z.string().max(3000)).length(3),
});
const jpeg = z.string().max(400_000).regex(/^[A-Za-z0-9+/]+=*$/);
const pillar = z.object({ id: z.string().max(20), name: z.string().max(80), description: z.string().max(300) });

export const aiRequest = z.discriminatedUnion("task", [
  /** The picture someone chose as inspiration: a small JPEG, base64. */
  z.object({ task: z.literal("look"), image: z.string().max(400_000).regex(/^[A-Za-z0-9+/]+=*$/) }),
  /** Several posts on one numbered sheet. */
  z.object({ task: z.literal("looks"), count: z.number().int().min(2).max(12), image: z.string().max(400_000).regex(/^[A-Za-z0-9+/]+=*$/) }),
  /** A picture prompt to fit more closely to its post. */
  z.object({ task: z.literal("prompt"), hook: short, angle: z.string().max(400), caption: z.string().max(3000), idea: z.string().max(600), draft: z.string().max(5000) }),
  /** One post's design, drawn after a sample. */
  z.object({
    task: z.literal("draw"),
    image: jpeg,
    /** How the current drawing looks, when it is being changed. */
    now: jpeg.nullable(),
    current: z.string().max(60_000),
    change: z.string().max(600),
    format: z.enum(["image", "carousel"]),
    slides: z.array(z.object({ layout: z.string().max(20), title: z.string().max(300), body: z.string().max(600) })).min(1).max(12),
    hook: short,
    pillar: z.string().max(100),
    name: short,
    headline: short,
    photo: z.boolean(),
    /** The brand's own colors, when they should be used in place of the sample's. */
    colors: z.array(z.string().regex(/^#[0-9a-f]{6}$/i)).max(3),
  }),
  z.object({ task: z.literal("strategy"), brand }),
  z.object({
    task: z.literal("plan"),
    brand,
    pillars: z.array(pillar).length(4),
    slots: z
      .array(z.object({ date: z.string().refine(isIsoDate), format: z.enum(FORMATS), pillarId: z.string().max(20) }))
      .min(1)
      .max(30),
    keepHooks: z.array(short).max(30),
  }),
  z.object({
    task: z.literal("content"),
    brand,
    posts: z
      .array(
        z.object({
          format: z.enum(FORMATS),
          pillar: z.string().max(400),
          hook: short,
          angle: z.string().max(400),
          /** What to write. */
          parts: z.array(z.enum(PARTS)).min(1).max(8),
          /** The rest of the post as it stands, so new parts fit it. */
          keep: z.string().max(6000),
          /** The current version of the parts being rewritten. */
          replace: z.string().max(6000),
        }),
      )
      .min(1)
      .max(7),
  }),
]);
export type AiRequest = z.infer<typeof aiRequest>;
export type AiBrand = z.infer<typeof brand>;

/** What each task gives back. */
export interface AiResults {
  look: LookResult;
  looks: { looks: LookResult[] };
  prompt: { prompt: string };
  draw: DrawResult;
  strategy: StrategyResult;
  plan: PlanResult;
  content: ContentResult;
}

/** Font names are Google Fonts families. */
export interface DrawResult {
  fonts: { heading: string; body: string; accent: string | null };
  cover: string;
  inside: string | null;
  end: string | null;
}

export interface StrategyResult {
  pillars: { name: string; description: string }[];
  alternatives: { name: string; description: string }[];
  reason: string;
}
export interface PlanResult {
  ideas: { hook: string; angle: string }[];
}

export interface ContentResult {
  posts: Partial<PostContent>[];
}

export type AiErrorCode = "demo_limit" | "ai_off" | "bad_request" | "ai_failed" | "offline";
export interface AiErrorBody {
  error: AiErrorCode;
  message: string;
  limit?: number;
  resetAt?: string;
}
export interface Allowance {
  aiOn: boolean;
  limit: number;
  left: number;
  resetAt: string;
}
