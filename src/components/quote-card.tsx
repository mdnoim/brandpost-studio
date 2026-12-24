import type { Brand, Surface } from "@/lib/types";
import { SlideDesign } from "./slide-design";

/** A single line as a 4:5 post in the user's own brand and look. */
export function QuoteCard({ brand, text, on }: { brand: Brand; text: string; on?: Surface }) {
  return <SlideDesign brand={brand} slides={[{ layout: "quote", title: text, body: "", on }]} />;
}
