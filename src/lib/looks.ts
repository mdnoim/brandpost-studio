import { emptyBrand } from "./options";
import type { Brand, BrandColors, Look } from "./types";

/** Built-in looks, so nobody starts from an empty page. Each is a layout idea with one detail at most. */
export const LOOKS: (Look & { name: string; note: string; colors: BrandColors })[] = [
  { id: "clean", name: "Clean", note: "Bold words, top left", align: "left", place: "top", mark: "none", weight: 700, caps: false, on: "main", colors: { main: "#1F3A5F", accent: "#F4B8A0", background: "#F5F3EF" } },
  { id: "swiss", name: "Swiss", note: "Light, with a short line", align: "left", place: "bottom", mark: "line", weight: 700, caps: false, on: "background", colors: { main: "#D7352B", accent: "#111111", background: "#F4F4F2" } },
  { id: "centre", name: "Centered", note: "Calm, in the middle", align: "center", place: "middle", mark: "none", weight: 600, caps: false, on: "background", colors: { main: "#3F4A3C", accent: "#C98B5E", background: "#F3EFE6" } },
  { id: "poster", name: "Poster", note: "Capitals, big and loud", align: "left", place: "bottom", mark: "none", weight: 700, caps: true, on: "accent", colors: { main: "#111111", accent: "#FF6B35", background: "#F6F3EE" } },
  { id: "framed", name: "Framed", note: "A thin border", align: "center", place: "middle", mark: "frame", weight: 600, caps: false, on: "main", colors: { main: "#5B1F2E", accent: "#E9C9B1", background: "#F8F2EC" } },
  { id: "dot", name: "One dot", note: "A single round mark", align: "left", place: "bottom", mark: "dot", weight: 600, caps: false, on: "background", colors: { main: "#1B1B1B", accent: "#2F6F5E", background: "#F1EDE4" } },
  { id: "band", name: "Color band", note: "Your name on a stripe", align: "left", place: "top", mark: "band", weight: 700, caps: false, on: "background", colors: { main: "#243B53", accent: "#E07A5F", background: "#FFFFFF" } },
  { id: "editorial", name: "Editorial", note: "Light type, room to breathe", align: "left", place: "middle", mark: "line", weight: 400, caps: false, on: "main", colors: { main: "#22262B", accent: "#E5533D", background: "#F1F1EF" } },
  { id: "photo", name: "Full photo", note: "Your photo, words on top", align: "left", place: "bottom", mark: "none", weight: 700, caps: false, on: "main", photo: "full", colors: { main: "#17201C", accent: "#D9F26B", background: "#F2F4EF" } },
  { id: "split", name: "Photo on top", note: "Photo above, words below", align: "left", place: "top", mark: "none", weight: 700, caps: false, on: "background", photo: "top", highlight: "color", colors: { main: "#2B2A6B", accent: "#E4572E", background: "#F6F1E7" } },
  { id: "portrait", name: "Round portrait", note: "You, in a circle", align: "center", place: "top", mark: "none", weight: 600, caps: false, on: "main", photo: "circle", colors: { main: "#7A2E3A", accent: "#F3C9A8", background: "#FAF3EC" } },
  { id: "arch", name: "Arch", note: "One big soft shape", align: "left", place: "top", mark: "none", weight: 600, caps: false, on: "background", shape: "arch", shapeSide: "right", highlight: "underline", colors: { main: "#264653", accent: "#E9A23B", background: "#FBF5EA" } },
];

export const lookNamed = (id: string): Look => {
  const found = LOOKS.find((l) => l.id === id) ?? LOOKS[0];
  return Object.fromEntries(Object.entries(found).filter(([k]) => !["name", "note", "colors"].includes(k))) as unknown as Look;
};
export const lookOf = (b: Pick<Brand, "look">): Look => b.look ?? LOOKS[0];

const same = (a: BrandColors, b: BrandColors) => a.main === b.main && a.accent === b.accent && a.background === b.background;
/** Built-in looks bring their own colors only while the user hasn't chosen any. */
export const stockColors = (b: Pick<Brand, "colors">) => same(b.colors, emptyBrand().colors) || LOOKS.some((l) => same(l.colors, b.colors));
