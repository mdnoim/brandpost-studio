import type { Brand } from "./types";

export const MAX_HOOK_WORDS = 14; // "under 15"
export const PLACEHOLDER = "[add your real example]";

const BANNED = [
  "in today's fast-paced world",
  "in today's world",
  "unlock your potential",
  "unlock the power",
  "game-changer",
  "game changer",
  "take it to the next level",
  "to the next level",
  "let that sink in",
  "read that again",
  "buckle up",
  "delve",
  "here's the kicker",
];

export const countWords = (s: string) => (s.trim().match(/\S+/g) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
export const countEmoji = (s: string) => (s.match(/\p{Extended_Pictographic}/gu) ?? []).length;

/**
 * Money, percentages, multiples and head counts that the user never gave us.
 * This can't prove a claim is true. It only points at the ones worth checking.
 */
export function unsupportedClaims(text: string, brand: Brand): string[] {
  const known = [brand.name, brand.headline, brand.industry, brand.offer, brand.audienceNote, ...brand.examples].join(" ").toLowerCase();
  const pattern =
    /[$€£]\s?\d[\d.,]*\s?(?:k|m|bn|million|billion)?\b|\b\d[\d.,]*\s?(?:%|percent\b|x\b|k\b)|\b\d[\d.,]*\+?\s(?:clients|customers|founders|companies|users|followers|leads|employees|years)\b/gi;
  return [...new Set((text.match(pattern) ?? []).map((m) => m.trim()))].filter((m) => !known.includes(m.toLowerCase()));
}

const wornOut = (s: string) => {
  const low = s.toLowerCase().replaceAll("’", "'");
  return BANNED.filter((b) => low.includes(b)).map((b) => `Uses the worn-out phrase "${b}".`);
};
/** The same checks for longer text. */
export function textProblems(text: string, brand: Brand): string[] {
  return [
    ...wornOut(text),
    ...(countEmoji(text) > 2 ? ["More than two emoji."] : []),
    ...unsupportedClaims(text, brand).map((c) => `Mentions "${c}", which isn't in your brand setup. Check it's true.`),
  ];
}
export const MIN_SLIDES = 6;
export const MAX_SLIDES = 9;
/** Anything in square brackets that starts with "add your" is waiting for the user's own facts. */
export const hasPlaceholder = (s: string) => /\[add your[^\]]*\]/i.test(s);
export const countTags = (s: string) => (s.match(/#[\p{L}\p{N}_]+/gu) ?? []).length;

/** Problems with a hook, in words a user can act on. */
export function hookProblems(hook: string, brand: Brand): string[] {
  const out: string[] = [];
  const words = countWords(hook);
  if (words > MAX_HOOK_WORDS) out.push(`${words} words long. Keep it to ${MAX_HOOK_WORDS} or fewer.`);
  out.push(...wornOut(hook));
  if (countEmoji(hook) > 1) out.push("Too many emoji. One is plenty in a hook.");
  for (const c of unsupportedClaims(hook, brand)) out.push(`Mentions "${c}", which isn't in your brand setup. Check it's true.`);
  return out;
}
