import type { NextRequest } from "next/server";
import { cleanLink, isMeta, isPinHost, pageImage, pinId } from "@/lib/links";
import { publicGet, publicUrl } from "@/lib/public-fetch";

export const maxDuration = 20;

const LIMITS = { image: 4_000_000, page: 2_000_000 };
const none = (status: number) => new Response(null, { status });

/** The address of the page's main picture, as the page itself names it for link previews. */
async function pictureOf(link: URL, signal: AbortSignal) {
  const page = await publicGet(link, LIMITS, signal);
  if (!page || page.type.startsWith("image/")) return page;
  // Pinterest names its pictures in a small public record, which is quicker and larger than the page's own.
  if (isPinHost(page.url.hostname)) {
    const id = pinId(page.url.pathname);
    if (!id) return null;
    const about = await publicGet(new URL(`https://www.pinterest.com/oembed.json?url=${encodeURIComponent(`https://www.pinterest.com/pin/${id}/`)}`), LIMITS, signal);
    const thumb: unknown = about?.type === "application/json" ? JSON.parse(about.body.toString()).thumbnail_url : null;
    const url = typeof thumb === "string" ? publicUrl(thumb) : null;
    if (!url || url.hostname !== "i.pinimg.com") return null;
    const larger = new URL(url.href.replace(/^(https:\/\/i\.pinimg\.com)\/\d+x\d*\//, "$1/736x/"));
    return (await publicGet(larger, LIMITS, signal)) ?? publicGet(url, LIMITS, signal);
  }
  const named = pageImage(page.body.toString());
  const url = named ? publicUrl(named, page.url) : null;
  // When Instagram or Facebook wants a login, the page names their own logo, which isn't the post.
  if (!url || (isMeta(page.url.hostname) && (/^\/(?:login|accounts)\b/.test(page.url.pathname) || /(?:^|\.)static\./.test(url.hostname)))) return null;
  return publicGet(url, LIMITS, signal);
}

/** Sends back the main picture of one public page. Only this site's own pages may ask, and nothing is stored. */
export async function GET(req: NextRequest) {
  if (req.headers.get("sec-fetch-site") !== "same-origin") return none(403);
  const link = cleanLink(req.nextUrl.searchParams.get("url") ?? "");
  const url = link ? publicUrl(link) : null;
  if (!url) return none(400);
  try {
    const got = await pictureOf(url, AbortSignal.timeout(15_000));
    if (!got || !/^image\/(?:jpeg|png|webp)$/.test(got.type)) return none(404);
    return new Response(new Uint8Array(got.body), { headers: { "Content-Type": got.type, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox", "Cache-Control": "private, max-age=3600" } });
  } catch {
    return none(502);
  }
}
