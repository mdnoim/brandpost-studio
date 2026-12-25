import { z } from "zod";
import { HIGHLIGHTS, PHOTO_SLOTS, SHAPES, TYPE_SIZES } from "./types";

const color = z.string().describe("Six-digit hex such as #1F3A5F");

/** What Claude reports about a picture's style. It never includes the picture's words or subject. */
export const lookSchema = z.object({
  main: color.describe("Hex. The background if it is colored or dark. On a pale background, the heading color or the strongest color that is not the shape's. Never a color that appears only inside a photo"),
  accent: color.describe("Hex. If there is a flat decorative shape, its color. Otherwise the color of highlights or small details, or the heading color. Never a color that appears only inside a photo"),
  background: color.describe("Hex. A pale paper color that suits the design, or its real one if the page is pale"),
  on: z.enum(["main", "accent", "background"]).describe("Which of the three fills the background behind the words"),
  ink: z.string().nullable().describe("Hex of the heading. null if it is plain black or white"),
  align: z.enum(["left", "center"]),
  place: z.enum(["top", "middle", "bottom"]).describe("Where the heading sits on the canvas. If the words are on a card, where the card sits"),
  size: z.enum(TYPE_SIZES).describe("Size of the heading against the canvas. large: a few huge words. small: lots of empty space around it"),
  weight: z.enum(["light", "medium", "bold"]),
  caps: z.boolean().describe("true if the heading is all capitals"),
  font: z.string().nullable().describe("Name of the Google Fonts family closest to the heading's letters, such as Playfair Display, Bebas Neue or DM Sans. Match serif, script, condensed or rounded first"),
  photo: z.enum(PHOTO_SLOTS).describe("Where the photo or detailed picture sits. full: behind the words. circle: cut into a circle. none: no photo"),
  shape: z.enum(SHAPES).describe("The largest flat decorative shape. block: a flat color band across the canvas. none if there isn't one"),
  shapeSide: z.enum(["left", "right"]),
  mark: z.enum(["none", "line", "dot", "frame", "band"]).describe("One small detail. line: short rule by the heading. frame: thin border around everything. band: colored strip at the bottom"),
  highlight: z.enum(HIGHLIGHTS).describe("How some heading words stand out from the rest: another color, a filled box behind them, or an underline"),
  card: z.boolean().describe("true if the words sit on a separate plain card or panel on top of the background"),
});
export type LookResult = z.infer<typeof lookSchema>;
