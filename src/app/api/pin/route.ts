import type { NextRequest } from "next/server";
import { isPinHost, pinId, pinLink } from "@/lib/pin";

const MAX_BYTES = 8_000_000;
const AGENT = { "User-Agent": "Mozilla/5.0 (compatible; BrandpostStudio)" };
const get = (url: string, redirect: RequestRedirect = "error") => fetch(url, { headers: AGENT, redirect, signal: AbortSignal.timeout(8000) });
const none = (status: number) => new Response(null, { status });

/** Short links are followed one hop at a time, and never off Pinterest. */
async function idOf(link: string): Promise<string | null> {
  let url = new URL(link);
  for (let hop = 0; hop < 5; hop++) {
    const id = url.hostname === "pin.it" ? null : pinId(url.pathname);
    if (id) return id;
    const to = (await get(url.href, "manual")).headers.get("location");
    if (!to) return null;
    url = new URL(to, url);
    if (url.protocol !== "https:" || !isPinHost(url.hostname)) return null;
  }
  return null;
}

/** Sends back the picture of one public pin. Only Pinterest addresses are ever fetched, and nothing is stored. */
export async function GET(req: NextRequest) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return none(403);
  const link = pinLink(req.nextUrl.searchParams.get("url") ?? "");
  if (!link) return none(400);
  try {
    const id = await idOf(link);
    if (!id) return none(404);
    const about = await get(`https://www.pinterest.com/oembed.json?url=${encodeURIComponent(`https://www.pinterest.com/pin/${id}/`)}`);
    const thumb = about.ok ? ((await about.json()) as { thumbnail_url?: unknown }).thumbnail_url : null;
    if (typeof thumb !== "string" || new URL(thumb).origin !== "https://i.pinimg.com") return none(404);
    let image = await get(thumb.replace(/^(https:\/\/i\.pinimg\.com)\/\d+x\d*\//, "$1/736x/"));
    if (!image.ok) image = await get(thumb);
    const type = image.headers.get("content-type") ?? "";
    if (!image.ok || !/^image\/(jpeg|png|webp)$/.test(type) || Number(image.headers.get("content-length") ?? 0) > MAX_BYTES) return none(404);
    const bytes = await image.arrayBuffer();
    if (bytes.byteLength > MAX_BYTES) return none(404);
    return new Response(bytes, { headers: { "Content-Type": type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" } });
  } catch {
    return none(502);
  }
}
