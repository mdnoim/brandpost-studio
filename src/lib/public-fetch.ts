import { lookup } from "node:dns";
import { request } from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";

/**
 * Fetches an address a visitor typed. The server must never be talked into reading its own network,
 * so every hop is https on the usual port, and the address is checked at the moment it is connected to.
 */
const closed = new BlockList();
for (const [net, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3]] as const) closed.addSubnet(net, bits, "ipv4");
// Only 2000::/3 is public. These parts of it can lead back to private addresses.
const open6 = new BlockList();
open6.addSubnet("2000::", 3, "ipv6");
for (const [net, bits] of [["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["3fff::", 20]] as const) closed.addSubnet(net, bits, "ipv6");

export const isPublicAddress = (ip: string) => {
  const v = isIP(ip);
  return v === 4 ? !closed.check(ip, "ipv4") : v === 6 && open6.check(ip, "ipv6") && !closed.check(ip, "ipv6");
};

/** Null when the address isn't one this server may open. */
export function publicUrl(text: string, base?: URL): URL | null {
  try {
    const url = new URL(text, base);
    if (url.protocol === "http:") url.protocol = "https:";
    const host = url.hostname;
    const ok = url.protocol === "https:" && !url.port && !url.username && !url.password && host.includes(".") && !host.endsWith(".") && !host.startsWith("[") && !isIP(host);
    return ok ? url : null;
  } catch {
    return null;
  }
}

const publicLookup: LookupFunction = (host, options, done) =>
  lookup(host, { ...options, all: true }, (error, list) => {
    const bad = error ?? (!list.length || !list.every((a) => isPublicAddress(a.address)) ? new Error("Not a public address") : null);
    if (bad) return done(bad, "", 4);
    if (options.all) done(null, list);
    else done(null, list[0].address, list[0].family);
  });

export interface Got {
  url: URL;
  type: string;
  body: Buffer;
}

/** `limit` is how much is read. A picture over it is refused, and a page is cut there, as its picture is named near the top. */
export async function publicGet(start: URL, limits: { image: number; page: number }, signal: AbortSignal): Promise<Got | null> {
  let url = start;
  for (let hop = 0; hop < 6; hop++) {
    const answer = await once(url, limits, signal);
    if (!answer || "body" in answer) return answer;
    const next = publicUrl(answer.to, url);
    if (!next) return null;
    url = next;
  }
  return null;
}

function once(url: URL, limits: { image: number; page: number }, signal: AbortSignal): Promise<Got | { to: string } | null> {
  return new Promise((resolve, reject) => {
    const req = request(url, { signal, lookup: publicLookup, agent: false, headers: { "User-Agent": "Mozilla/5.0 (compatible; BrandpostStudio)", Accept: "text/html,image/jpeg,image/png,image/webp;q=0.9", "Accept-Language": "en", "Accept-Encoding": "gzip, br" } }, (res) => {
      const status = res.statusCode ?? 0;
      const end = (value: Got | { to: string } | null) => { resolve(value); res.destroy(); };
      if (status >= 300 && status < 400 && res.headers.location) return end({ to: res.headers.location });
      const type = (res.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
      const image = type.startsWith("image/");
      if (status !== 200 || !(image || type === "text/html" || type === "application/xhtml+xml" || type === "application/json")) return end(null);
      const packed = res.headers["content-encoding"];
      const unpack = packed === "br" ? createBrotliDecompress() : packed === "gzip" ? createGunzip() : packed === "deflate" ? createInflate() : null;
      const stream = unpack ? res.pipe(unpack) : res;
      const max = image ? limits.image : limits.page;
      const parts: Buffer[] = [];
      let size = 0;
      res.on("error", reject);
      stream.on("error", reject);
      stream.on("data", (part: Buffer) => {
        parts.push(part);
        size += part.length;
        if (size > max) end(image ? null : { url, type, body: Buffer.concat(parts) });
      });
      stream.on("end", () => resolve({ url, type, body: Buffer.concat(parts) }));
    });
    req.on("error", reject);
    req.end();
  });
}
