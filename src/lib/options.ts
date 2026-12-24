import type { Aim, Audience, Brand, BrandColors, FONT_IDS, Format, PillarIdea, Rhythm, Role, Tone } from "./types";

export const ROLE_LABEL: Record<Role, string> = {
  coach: "Coach",
  founder: "Founder",
  consultant: "Consultant",
  creator: "Creator",
  other: "Other professional",
};
export const AUDIENCE_LABEL: Record<Audience, string> = {
  clients: "Clients",
  investors: "Investors",
  hires: "People to hire",
  partners: "Partners",
};
export const AIM_LABEL: Record<Aim, string> = {
  leads: "Get leads",
  authority: "Build authority",
  fundraising: "Raise funding",
  hiring: "Hire people",
  calls: "Book calls",
  courses: "Sell a course",
};
export const TONE_LABEL: Record<Tone, { name: string; example: string }> = {
  warm: { name: "Warm", example: "You’re not behind. You’re doing three jobs." },
  direct: { name: "Direct", example: "Stop quoting by the hour. Here’s why." },
  expert: { name: "Expert", example: "Two causes look the same from outside. They aren’t." },
  story: { name: "Story-led", example: "The call came at ten past six. I nearly let it ring." },
  bold: { name: "Bold", example: "Your mission statement is wallpaper." },
};
export const FORMAT_LABEL: Record<Format, string> = {
  text: "Text post",
  image: "Image post",
  carousel: "Carousel",
  video: "Video",
};

/** Fonts bundled with the app. Read any font through fontOf in lib/fonts, which also knows Google Fonts. */
export const FONTS: Record<(typeof FONT_IDS)[number], { name: string; note: string; heading: string; body: string }> = {
  source: { name: "Source Sans", note: "Plain and clear", heading: "'Source Sans 3 Variable'", body: "'Source Sans 3 Variable'" },
  archivo: { name: "Archivo", note: "Wide and sturdy", heading: "'Archivo Variable'", body: "'Inter Variable'" },
  newsreader: { name: "Newsreader", note: "Editorial serif", heading: "'Newsreader Variable'", body: "'Inter Variable'" },
  bitter: { name: "Bitter", note: "Friendly slab", heading: "'Bitter Variable'", body: "'Source Sans 3 Variable'" },
  franklin: { name: "Libre Franklin", note: "Newspaper sans", heading: "'Libre Franklin Variable'", body: "'Libre Franklin Variable'" },
};

export const PALETTES: { name: string; colors: BrandColors }[] = [
  { name: "Brick", colors: { main: "#9E3B26", accent: "#F0B94A", background: "#F7F4F1" } },
  { name: "Harbour", colors: { main: "#0F4C52", accent: "#FF8A5B", background: "#EDF2F1" } },
  { name: "Signal", colors: { main: "#F5C62C", accent: "#1C1C1C", background: "#FFFFFF" } },
  { name: "Plum", colors: { main: "#4A2545", accent: "#E8A5B5", background: "#F6F2F5" } },
  { name: "Graphite", colors: { main: "#22262B", accent: "#E5533D", background: "#F1F1EF" } },
  { name: "Moss", colors: { main: "#44512B", accent: "#D9B384", background: "#F4F4EC" } },
];

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const DEFAULT_RHYTHM: Record<Role, Rhythm> = {
  coach: ["text", "carousel", "image", "text", null, null, "video"],
  founder: ["text", "image", "carousel", "text", "video", null, null],
  consultant: ["image", "text", "carousel", "video", "text", null, null],
  creator: ["text", "carousel", "video", "image", "text", null, null],
  other: ["text", "carousel", "text", "image", "video", null, null],
};

/** Starting pillars per role. Used when the AI is off, and as a reference for the AI. */
export const STARTER_PILLARS: Record<Role, PillarIdea[]> = {
  coach: [
    { name: "Problems clients bring", description: "The questions you hear in first sessions, answered plainly." },
    { name: "How the work is done", description: "Exercises, questions and methods people can try themselves." },
    { name: "Mindset, without slogans", description: "What gets in people’s way, told through ordinary moments." },
    { name: "Your own practice", description: "What you’ve changed your mind about as a coach." },
    { name: "Myths in coaching", description: "Common advice you disagree with, and what you say instead." },
    { name: "Before you hire a coach", description: "Help people decide if they need one at all." },
  ],
  founder: [
    { name: "Building in public", description: "What you’re making, what you cut and how you decided." },
    { name: "Lessons learned", description: "Mistakes and corrections, told while they’re still fresh." },
    { name: "Industry views", description: "What outsiders get wrong about your market." },
    { name: "Team and culture", description: "How you hire, meet, disagree and get work done." },
    { name: "Customer stories", description: "What real use looks like, with permission." },
    { name: "Founder’s numbers", description: "The measures you watch, and why those ones." },
  ],
  consultant: [
    { name: "Common mistakes", description: "Patterns you see again and again, and how to fix them." },
    { name: "Teardowns", description: "Take one example apart and rebuild it step by step." },
    { name: "How projects run", description: "Show buyers what working with you is like." },
    { name: "Strong opinions", description: "Where you disagree with standard advice in your field." },
    { name: "Tools and templates", description: "Checklists and documents people can use today." },
    { name: "Buying advice", description: "How to scope, brief and choose a consultant." },
  ],
  creator: [
    { name: "The craft", description: "How you make the work, shown in detail." },
    { name: "Behind the piece", description: "Drafts, dead ends and decisions." },
    { name: "Audience questions", description: "Answer one real question at a time." },
    { name: "The business side", description: "Pricing, contracts, tools and habits." },
    { name: "Taste", description: "Work you admire and exactly why it works." },
    { name: "Experiments", description: "Something you tried and what you noticed." },
  ],
  other: [
    { name: "What the job is like", description: "The parts of your work people don’t see." },
    { name: "Lessons from the field", description: "What experience taught you that training didn’t." },
    { name: "Useful how-tos", description: "One skill, explained so a beginner can use it." },
    { name: "Views on the industry", description: "What’s changing, and what you’d keep." },
    { name: "Career decisions", description: "Choices you made and how you made them." },
    { name: "People and credit", description: "Colleagues and mentors who shaped your work." },
  ],
};

export function emptyBrand(): Brand {
  return {
    role: null,
    name: "",
    headline: "",
    industry: "",
    audiences: [],
    audienceNote: "",
    aim: null,
    offer: "",
    tone: null,
    words: ["", "", ""],
    // The colors of the first built-in look, so its picture and the preview agree.
    colors: { main: "#1F3A5F", accent: "#F4B8A0", background: "#F5F3EF" },
    font: "source",
    headshot: null,
    examples: ["", "", ""],
  };
}
