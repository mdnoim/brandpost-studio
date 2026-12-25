export const FORMATS = ["text", "image", "carousel", "video"] as const;
export type Format = (typeof FORMATS)[number];

export const ROLES = ["coach", "founder", "consultant", "creator", "other"] as const;
export type Role = (typeof ROLES)[number];

export const AUDIENCES = ["clients", "investors", "hires", "partners"] as const;
export type Audience = (typeof AUDIENCES)[number];

export const AIMS = ["leads", "authority", "fundraising", "hiring", "calls", "courses"] as const;
export type Aim = (typeof AIMS)[number];

export const TONES = ["warm", "direct", "expert", "story", "bold"] as const;
export type Tone = (typeof TONES)[number];

/** Fonts that ship with the app. */
export const FONT_IDS = ["source", "archivo", "newsreader", "bitter", "franklin"] as const;
/** One of the ids above, or "g:Family Name" for a font from Google Fonts. */
export type FontId = string;

export interface BrandColors {
  main: string;
  accent: string;
  background: string;
}

export const PHOTO_SLOTS = ["none", "full", "top", "bottom", "left", "right", "circle"] as const;
export const SHAPES = ["none", "circle", "ring", "arch", "block"] as const;
export const TYPE_SIZES = ["small", "medium", "large"] as const;
export const HIGHLIGHTS = ["none", "color", "box", "underline"] as const;

/** How the designs are put together. Colors and font stay the brand's own. */
export interface Look {
  /** A built-in look, or "reference" when it was read from the user's own inspiration. */
  id: string;
  align: "left" | "center";
  place: "top" | "middle" | "bottom";
  /** The one small detail a design may carry. */
  mark: "none" | "line" | "dot" | "frame" | "band";
  weight: 400 | 600 | 700;
  caps: boolean;
  /** Background of covers and single images. */
  on: keyof BrandColors;
  /** Where the user's own photo goes on covers and single images. */
  photo?: (typeof PHOTO_SLOTS)[number];
  shape?: (typeof SHAPES)[number];
  /** Which side the shape sits on. It always keeps clear of the words. */
  shapeSide?: "left" | "right";
  size?: (typeof TYPE_SIZES)[number];
  /** Heading color, used wherever it can be read. */
  ink?: string | null;
  /** How the last word of a heading stands out. */
  highlight?: (typeof HIGHLIGHTS)[number];
  /** Words sit on a plain card. */
  card?: boolean;
}
/** One post from a profile, read as a style. */
export interface PostStyle {
  image: string;
  look: Look;
  colors: BrandColors;
  font?: FontId | null;
}

/** The pin or image the user picked. Only its style is used, never its content. */
export interface Reference {
  /** A small copy, kept in this browser */
  image: string;
  link: string | null;
  look: Look;
  colors: BrandColors;
  /** What the user had before, to go back to. */
  own: { colors: BrandColors; look: Look | null; font?: FontId };
  /** The font the image was read as using, if that was possible. */
  font?: FontId | null;
  /** True when Claude read it. Otherwise the browser did, which sees less. */
  close?: boolean;
  /** Several styles, taken from a profile page or several pictures. Posts take turns using them. */
  set?: PostStyle[] | null;
  /** With a set, designs keep the brand's colors and only borrow the layouts. */
  keepColors?: boolean;
}

/** What goes with a post: a design made here, a prompt for another tool, or only the words. */
export type VisualKind = "design" | "prompt" | "none";
/** What someone wants to see. Anything left empty is taken from the post. */
export interface PromptBrief {
  idea: string;
  show: string;
  mood: string;
  /** Words on the picture. Null when not answered. */
  words: boolean | null;
}

/** A design Claude drew for one post, as plain HTML. See art.ts for how it is read. */
export interface Art {
  cover: string;
  /** Carousels: every slide between the first and the last. */
  inside: string | null;
  end: string | null;
  fonts: { heading: FontId; body: FontId; accent: FontId | null };
  /** Which sample it follows, to tell when the sample has changed. */
  from: string;
}

export interface Brand {
  role: Role | null;
  name: string;
  headline: string;
  industry: string;
  audiences: Audience[];
  audienceNote: string;
  aim: Aim | null;
  offer: string;
  tone: Tone | null;
  words: [string, string, string];
  colors: BrandColors;
  font: FontId;
  /**
   * The headshot slot. A data URL (user upload) or a path such as
   * "/headshots/renata.jpg". Null draws an initials portrait instead.
   */
  headshot: string | null;
  examples: [string, string, string];
  /** Left out until the user picks one. */
  look?: Look | null;
  /** The user's photo for designs that have a place for one. The headshot is used without it. */
  photo?: string | null;
  reference?: Reference | null;
  /** Only set while one post is drawn. */
  art?: Art | null;
  /** For every post that hasn't its own choice. Left out, posts get designs. */
  visual?: VisualKind;
}

export interface PillarIdea {
  name: string;
  description: string;
}
export interface Pillar extends PillarIdea {
  id: string;
}

/** Index 0 is Monday. Null means no post that day. */
export type Rhythm = (Format | null)[];

export interface Strategy {
  pillars: Pillar[];
  alternatives: PillarIdea[];
  reason: string;
  rhythm: Rhythm;
  startDate: string;
}

/** Carousel slides use the first list, single images the second. All share a title and a body, so layouts swap without losing text. */
export const SLIDE_LAYOUTS = ["cover", "point", "statement", "list", "contrast", "end"] as const;
export const IMAGE_LAYOUTS = ["quote", "tips", "contrast", "story", "framework"] as const;
export type SlideLayout = (typeof SLIDE_LAYOUTS)[number] | (typeof IMAGE_LAYOUTS)[number];
export type Surface = keyof BrandColors;

export interface Slide {
  layout: SlideLayout;
  title: string;
  /** One item per line in lists. In "contrast", line one is before and line two is after. */
  body: string;
  /** Background color. Left out, each layout picks its own. */
  on?: Surface;
}
export interface Script {
  /** The hook opens the video, so only the points and the ending live here. */
  points: { title: string; say: string }[];
  cta: string;
}

/** The parts of a post that can be written or rewritten on their own. */
export const PARTS = ["hook", "caption", "cta", "hashtags", "firstComment", "design", "slides", "script"] as const;
export type Part = (typeof PARTS)[number];
export type EditableField = Part | "angle" | "pillarId" | "format" | "date" | "video";

export interface PostContent {
  /** Three ways to open the post. The chosen one is also stored as the post's hook. */
  hooks: string[];
  caption: string;
  cta: string;
  hashtags: string;
  firstComment: string;
  /** Image posts */
  design?: Slide;
  /** Carousels */
  slides?: Slide[];
  /** Videos */
  script?: Script;
}
export interface VideoSettings {
  /** Off unless the user turns it on. */
  music: boolean;
  /** An uploaded recording. The sound itself is stored separately, under this post. */
  voice: { name: string; seconds: number } | null;
}

export interface PlanPost {
  id: string;
  date: string;
  format: Format;
  pillarId: string;
  hook: string;
  angle: string;
  content?: PostContent;
  video?: VideoSettings;
  /** A photo for this post only. */
  photo?: string | null;
  visual?: VisualKind;
  brief?: PromptBrief;
  prompt?: string | null;
  art?: Art | null;
  /** Which style of the set this post uses. Left out, posts take turns. */
  style?: number | null;
  /** Fields the user changed by hand. Regeneration must never overwrite these. */
  edited: EditableField[];
}

export interface Plan {
  startDate: string;
  posts: PlanPost[];
}

export interface Workspace {
  id: string;
  sample: boolean;
  setupDone: boolean;
  brand: Brand;
  strategy: Strategy | null;
  plan: Plan | null;
  /** Post id to the fingerprint it had when it was last exported. */
  exported?: Record<string, string>;
}
