import type { AiRequest } from "./api-types";
import { contentOf } from "./store";
import { brandFor, designOf, lines, scriptOf, slidesOf } from "./slides";
import type { Brand, Look, PlanPost, PromptBrief, VisualKind, Workspace } from "./types";

export const VISUALS: [VisualKind, string, string][] = [
  ["design", "A design", "Made here, in your style"],
  ["prompt", "A prompt", "For the image or video tool you use"],
  ["none", "Nothing", "Only the words"],
];
/** What goes with a post: its own choice first, then the brand's. */
export const visualOf = (b: Pick<Brand, "visual">, p: Pick<PlanPost, "format" | "visual">): VisualKind => (p.format === "text" ? "none" : (p.visual ?? b.visual ?? "design"));

export const SHOWS = ["Someone at work", "One object from the story", "A place", "Only shapes and color"] as const;
export const MOODS = ["Calm", "Bold", "Warm", "Serious"] as const;
export const emptyBrief: PromptBrief = { idea: "", show: "", mood: "", words: null };

const PLACE = { top: "at the top", middle: "in the middle", bottom: "at the bottom" };
const PHOTO: Record<NonNullable<Look["photo"]>, string> = { none: "", full: "one picture fills the whole frame", top: "the picture fills the top half", bottom: "the picture fills the bottom half", left: "the picture fills the left side", right: "the picture fills the right side", circle: "the picture is cut into a circle" };
const SHAPE: Record<NonNullable<Look["shape"]>, string> = { none: "", circle: "one large flat circle in a corner", ring: "one large ring in a corner", arch: "one large flat arch", block: "a flat band of color along one edge" };
const MOOD: Record<string, string> = { Calm: "calm, with a lot of empty space and soft daylight", Bold: "bold, with strong contrast and one clear focus", Warm: "warm and human, in natural light", Serious: "serious and precise, with little on show" };

/** The brand's style in words an image tool understands. */
function styleOf(b: Brand): string {
  const l = b.look;
  const layout = [l && PHOTO[l.photo ?? "none"], l && SHAPE[l.shape ?? "none"], l?.card && "the words sit on a plain card"].filter(Boolean).join(", ");
  const ground = b.colors[l?.on ?? "main"];
  const details = [...new Set([b.colors.main, b.colors.accent, b.colors.background])].filter((c) => c !== ground).slice(0, 2).join(" and ");
  return `Colors: ${ground} for the background${details && `, ${details} for the details`}. ${layout ? `Layout: ${layout}. ` : ""}One idea, clean edges, plenty of room.`;
}

/** A prompt for one post, written from the post itself. Answers that are missing are filled from it. */
export function buildPrompt(ws: Pick<Workspace, "brand" | "plan">, p: PlanPost, brief: PromptBrief = p.brief ?? emptyBrief): string {
  const b = brandFor(ws, p);
  const about = [p.hook && `“${p.hook}”`, p.angle].filter(Boolean).join(" ");
  const show = brief.idea.trim() || (brief.show && `${brief.show}, chosen to fit what the post says`) || `One real moment or object from ${b.industry || "the work"} that makes the post’s point without words`;
  const mood = brief.mood ? (MOOD[brief.mood] ?? brief.mood) : "honest and everyday, not staged";
  // "No text" in their own words counts as an answer too.
  const words = brief.words ?? (p.format !== "video" && !/\b(?:no|without)(?: any)? (?:text|words|letters)\b/i.test(brief.idea));
  const at = b.look ? PLACE[b.look.place] : "at the top";
  const avoid = "Avoid: stock photo poses, glow, 3D icons, fake logos, extra text, numbers or results that aren’t in this prompt.";
  const end = (x: string) => (/[.!?]$/.test(x.trim()) ? x.trim() : `${x.trim()}.`);
  const common = [`Show: ${end(show)}`, `Feeling: ${mood}.`, styleOf(b)];

  if (p.format === "carousel")
    return [
      `Make ${slidesOf(p).length} images for a LinkedIn carousel, each 4:5 portrait (1080 x 1350), all in the same style.`,
      about && `The post: ${about}`,
      ...common,
      words
        ? `Put these words on the images, one line for each image, spelled exactly like this, ${at}:\n${slidesOf(p).map((s, i) => `${i + 1}. ${s.title}${s.body.trim() ? ` / ${lines(s.body).join(" / ")}` : ""}`).join("\n")}`
        : `No words or letters on any image. What each one should show:\n${slidesOf(p).map((s, i) => `${i + 1}. ${s.title}`).join("\n")}`,
      avoid,
    ].filter(Boolean).join("\n\n");

  if (p.format === "video") {
    const { points } = scriptOf(p);
    const scenes = points.map((x) => x.title || x.say).filter(Boolean);
    return [
      "Make a short vertical video, 9:16, 20 to 30 seconds, with one simple shot for each scene.",
      about && `The post: ${about}`,
      ...common,
      scenes.length > 0 && `Scenes:\n${[p.hook, ...scenes, contentOf(p).script?.cta].filter(Boolean).map((x, i) => `${i + 1}. ${x}`).join("\n")}`,
      words ? "Show each scene’s line as short on-screen text, spelled exactly as written." : "No on-screen text.",
      avoid,
    ].filter(Boolean).join("\n\n");
  }
  const title = designOf(p).title || p.hook;
  return [
    "Make one image for a LinkedIn post, 4:5 portrait (1080 x 1350).",
    about && `The post: ${about}`,
    ...common,
    words && title ? `Words on the image, spelled exactly like this and nothing else, large and easy to read, ${at}: “${title}”` : "No words or letters in the image.",
    avoid,
  ].filter(Boolean).join("\n\n");
}

/** The prompt as it stands: the person's own version, or one made from the post. */
export const promptOf = (ws: Pick<Workspace, "brand" | "plan">, p: PlanPost) => p.prompt?.trim() || buildPrompt(ws, p);

export const promptRequest = (p: PlanPost, draft: string, idea: string): Extract<AiRequest, { task: "prompt" }> => ({ task: "prompt", hook: p.hook.slice(0, 300), angle: p.angle.slice(0, 400), caption: contentOf(p).caption.slice(0, 3000), idea: idea.slice(0, 600), draft: draft.slice(0, 5000) });
