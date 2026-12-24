const HOST = /^(?:[a-z]{2,3}\.)?pinterest\.(?:com|[a-z]{2}|com?\.[a-z]{2})$/;

export const isPinHost = (host: string) => host === "pin.it" || HOST.test(host);
export const pinId = (path: string) => /^\/pin\/(?:[^/]*?-+)?(\d{5,25})(?:\/|$)/.exec(path)?.[1] ?? null;

/** A clean pin address, or null when the text isn't a link to one pin. */
export function pinLink(text: string): string | null {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text.trim()) ? text.trim() : `https://${text.trim()}`);
  } catch {
    return null;
  }
  if (!isPinHost(url.hostname)) return null;
  if (url.hostname === "pin.it") return /^\/\w{4,20}\/?$/.test(url.pathname) ? `https://pin.it${url.pathname}` : null;
  const id = pinId(url.pathname);
  return id && `https://www.pinterest.com/pin/${id}/`;
}

export const DESIGN_TYPES = ["Instagram post", "LinkedIn carousel", "Quote post", "Video cover"] as const;
export const pinterestSearch = (industry: string, type: string) =>
  `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(`${industry.trim().slice(0, 80)} ${type} design`.trim().toLowerCase())}`;

/** The pin's picture, through this site's own server, because browsers can't read it from Pinterest directly. */
export async function pinImage(link: string): Promise<Blob | null> {
  try {
    const r = await fetch(`/api/pin?url=${encodeURIComponent(link)}`);
    return r.ok ? await r.blob() : null;
  } catch {
    return null;
  }
}
