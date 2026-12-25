const PINTEREST = /^(?:[a-z]{2,3}\.)?pinterest\.(?:com|[a-z]{2}|com?\.[a-z]{2})$/;
const under = (host: string, ...sites: string[]) => sites.some((s) => host === s || host.endsWith(`.${s}`));

export const isPinHost = (host: string) => host === "pin.it" || PINTEREST.test(host);
export const isMeta = (host: string) => under(host, "instagram.com", "facebook.com", "fb.com", "fb.watch", "threads.net", "threads.com");
export const pinId = (path: string) => /^\/pin\/(?:[^/]*?-+)?(\d{5,25})(?:\/|$)/.exec(path)?.[1] ?? null;

/** The first web address in the text, without tracking, or null. Share buttons often copy a sentence around it. */
export function cleanLink(text: string): string | null {
  const found = /https?:\/\/[^\s<>"']+/i.exec(text)?.[0] ?? (/^\S+$/.test(text.trim()) ? `https://${text.trim()}` : null);
  let url: URL;
  try {
    url = new URL(found ?? "");
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol) || !/^[^.].*\.[a-z][a-z0-9-]+$/.test(url.hostname) || url.href.length > 2000) return null;
  const id = isPinHost(url.hostname) ? pinId(url.pathname) : null;
  if (id) return `https://www.pinterest.com/pin/${id}/`;
  url.protocol = "https:";
  url.hash = "";
  for (const k of [...url.searchParams.keys()]) if (/^(?:utm_\w+|igsh(?:id)?|fbclid|gclid|mibextid|rdid)$/.test(k)) url.searchParams.delete(k);
  return url.href;
}

/** An Instagram profile only gives its profile photo, so people are asked for one post. */
export const isProfile = (link: string) => { const { hostname, pathname } = new URL(link); return under(hostname, "instagram.com") && !/\/(?:p|reels?|tv|share)\/[\w-]+/.test(pathname); };

/** What people call the site, for messages. */
export function siteName(link: string): string {
  const host = new URL(link).hostname.replace(/^(?:www|m|web)\./, "");
  if (isPinHost(host)) return "Pinterest";
  if (under(host, "instagram.com")) return "Instagram";
  if (under(host, "facebook.com", "fb.com", "fb.watch")) return "Facebook";
  return host;
}

/** The picture a page names for link previews. */
export function pageImage(html: string): string | null {
  const found = new Map<string, string>();
  for (const [tag] of html.matchAll(/<(?:meta|link)\s[^>]*>/gi)) {
    const at = (name: string) => { const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag); return m && (m[1] ?? m[2] ?? m[3]); };
    const key = (at("property") ?? at("name") ?? at("rel"))?.toLowerCase();
    const value = at("content") ?? at("href");
    if (key && value && !found.has(key)) found.set(key, value.trim());
  }
  const picked = ["og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src", "image_src"].map((k) => found.get(k)).find(Boolean);
  return picked?.replace(/&(?:amp|#0*38|#x0*26);/gi, "&") ?? null;
}

export const DESIGN_TYPES = ["Instagram post", "LinkedIn carousel", "Quote post", "Video cover"] as const;
export const pinterestSearch = (industry: string, type: string) =>
  `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(`${industry.trim().slice(0, 80)} ${type} design`.trim().toLowerCase())}`;

/** The page's picture, through this site's own server, because browsers can't read other sites directly. */
export async function linkImage(link: string): Promise<Blob | null> {
  try {
    const r = await fetch(`/api/picture?url=${encodeURIComponent(link)}`);
    return r.ok ? await r.blob() : null;
  } catch {
    return null;
  }
}
