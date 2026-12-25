export interface Box { x: number; y: number; w: number; h: number }
export const MAX_STYLES = 12;

/** Colors a profile page puts between posts: light mode, and the usual dark modes. */
const PAGES = [[255, 255, 255], [0, 0, 0], [12, 16, 20], [18, 18, 18]];
const SHAPES = [4 / 3, 5 / 4, 1];

/**
 * Finds the posts in a screenshot of a profile. They are equal boxes in 3 or more columns with thin,
 * plain gaps between them. Empty when the picture isn't such a grid.
 */
export function postsIn(px: Uint8ClampedArray, w: number, h: number): Box[] {
  let best: { boxes: Box[]; score: number } = { boxes: [], score: 0 };
  // Gaps are thinner than twice this.
  const reach = Math.max(4, Math.ceil(w * 0.014));
  for (const page of PAGES) {
    const plain = new Uint8Array(w * h);
    for (let i = 0; i < plain.length; i++) plain[i] = Math.abs(px[i * 4] - page[0]) < 18 && Math.abs(px[i * 4 + 1] - page[1]) < 18 && Math.abs(px[i * 4 + 2] - page[2]) < 18 ? 1 : 0;
    // Running totals, so the plain part of any box is known in one step.
    const W = w + 1, total = new Int32Array(W * (h + 1));
    for (let y = 0; y < h; y++) for (let x = 0, line = 0; x < w; x++) { line += plain[y * w + x]; total[(y + 1) * W + x + 1] = total[y * W + x + 1] + line; }
    const part = (l: number, t: number, r: number, b: number) => (total[b * W + r] - total[t * W + r] - total[b * W + l] + total[t * W + l]) / ((r - l) * (b - t));
    // The top of a profile holds the name and buttons, and the bottom may hold a menu, so columns are judged in between.
    const from = Math.floor(h * 0.45), to = Math.floor(h * 0.86);
    const share = new Float32Array(w);
    for (let x = 0; x < w; x++) share[x] = part(x, from, x + 1, to);
    // Browsers round box sizes, so a gap may sit a pixel off its place.
    const clear = (a: ArrayLike<number>, c: number) => { const m = Math.round(c); return m < 2 || m > a.length - 3 || Math.max(a[m - 1], a[m], a[m + 1]) > 0.975; };
    const filled = (a: ArrayLike<number>, c: number) => { const m = Math.round(c); return Number(m >= 0 && m < a.length && a[m] < 0.9); };

    const columns: { x: number; step: number; n: number; score: number }[] = [];
    for (let n = 3; n <= 6; n++)
      for (let step = Math.floor(w * 0.1); step * n <= w + 6; step += 0.5)
        for (let x = -2; x + step * n <= w + 3; x++) {
          let ok = true;
          for (let k = 1; ok && k < n; k++) ok = clear(share, x + step * k);
          if (!ok || !clear(share, x) || !clear(share, x + step * n)) continue;
          let sides = 0;
          for (let k = 0; k < n; k++) sides += filled(share, x + step * k + reach) + filled(share, x + step * (k + 1) - reach);
          // A pale post hides its own edge, so not every edge has to show.
          if (sides >= n * 1.2) columns.push({ x, step, n, score: sides / (n * 2) + (step * n) / w });
        }
    columns.sort((a, b) => b.score - a.score);
    for (const c of columns.slice(0, 24)) {
      const x0 = Math.max(0, Math.round(c.x + 2)), x1 = Math.min(w, Math.round(c.x + c.step * c.n - 2));
      const row = new Float32Array(h);
      for (let y = 0; y < h; y++) row[y] = part(x0, y, x1, y + 1);
      const heights = new Set(SHAPES.flatMap((r) => Array.from({ length: reach + 1 }, (_, g) => Math.round(((c.step - g) * r + g) * 2) / 2)));
      for (const tall of heights)
        for (let start = -tall; start < 0; start++) {
          const boxes: Box[] = [];
          let edges = 0;
          for (let y = start; y < h; y += tall) {
            const top = Math.max(0, Math.round(y));
            let bottom = Math.min(h, Math.round(y + tall));
            if (bottom - top < tall * 0.8 || !clear(row, y) || !clear(row, y + tall)) continue;
            // The gaps between columns run all the way down.
            let open = true;
            for (let k = 1; open && k < c.n; k++) {
              const m = Math.round(c.x + c.step * k);
              open = [m - 1, m, m + 1].some((x) => part(x, top, x + 1, bottom) > 0.975);
            }
            if (!open) continue;
            // An app's menu can lie over the last row. The posts end where it starts.
            const band = Math.round(tall * 0.05);
            for (let yy = Math.round(top + tall * 0.5), run = 0; yy < bottom - reach; yy++) {
              run = row[yy] > 0.93 ? run + 1 : 0;
              if (run === band) { bottom = yy - band + 1; break; }
            }
            if (bottom - top < tall * 0.6) continue;
            const cells: Box[] = [];
            for (let k = 0; k < c.n; k++) {
              // Trimmed to where the post starts, as far as a gap can reach.
              let l = Math.max(0, Math.round(c.x + c.step * k)), r = Math.min(w, Math.round(c.x + c.step * (k + 1))), t = top, b = bottom;
              const across = (yy: number) => part(l, yy, r, yy + 1) > 0.975;
              const down = (x: number) => part(x, top, x + 1, bottom) > 0.975;
              for (let i = 0; i < reach && down(l); i++) l++;
              for (let i = 0; i < reach && down(r - 1); i++) r--;
              for (let i = 0; i < reach && across(t); i++) t++;
              for (let i = 0; i < reach && across(b - 1); i++) b--;
              if (part(l, t, r, b) < 0.98) cells.push({ x: l, y: t, w: r - l, h: b - t });
            }
            if (cells.length < c.n - 1 && !boxes.length) continue;
            edges += filled(row, top + reach) + filled(row, bottom - reach);
            boxes.push(...cells);
          }
          const score = boxes.length >= 4 && edges >= (boxes.length / c.n) * 1.2 ? edges + c.score + boxes.length / 100 : 0;
          if (score > best.score) best = { boxes, score };
        }
    }
  }
  return best.boxes.slice(0, MAX_STYLES);
}
