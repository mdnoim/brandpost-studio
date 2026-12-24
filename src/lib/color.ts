export const isHex = (s: string) => /^#[0-9a-f]{6}$/i.test(s);

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const isBlue = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return b > r + 40 && b >= g;
};
/** Near-black or white, whichever reads better on the given color. Blue takes white as soon as large type reads well on it. */
export const textOn = (bg: string) => (contrast(bg, "#191919") >= contrast(bg, "#FFFFFF") && !(isBlue(bg) && contrast(bg, "#FFFFFF") >= 3) ? "#191919" : "#FFFFFF");
