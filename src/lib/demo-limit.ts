import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import type { Allowance } from "./api-types";

/**
 * Daily AI allowance per visitor, without a database.
 *
 * Two counters, and the higher one wins:
 *  1. a signed, httpOnly cookie, which survives server restarts
 *  2. a per-IP count in memory, which catches people who clear cookies
 *
 * The in-memory count is per server instance, so a determined person can get past it.
 * The spending limit on the Anthropic key is the real ceiling. See README.
 */
const COOKIE = "bps_ai";
const processSecret = randomBytes(32).toString("hex");
const secret = () => process.env.DEMO_LIMIT_SECRET || process.env.ANTHROPIC_API_KEY || processSecret;

export function dailyLimit() {
  const n = Number(process.env.DEMO_AI_REQUESTS_PER_DAY);
  return process.env.DEMO_AI_REQUESTS_PER_DAY && Number.isInteger(n) && n >= 0 ? n : 20;
}

const today = () => new Date().toISOString().slice(0, 10);
const resetAt = () => new Date(Date.parse(today()) + 86_400_000).toISOString();
const sign = (v: string) => createHmac("sha256", secret()).update(`demo-limit:${v}`).digest("base64url");

const byIp = new Map<string, number>();
let mapDay = "";
function ipKey(req: NextRequest) {
  const day = today();
  if (mapDay !== day) {
    byIp.clear();
    mapDay = day;
  }
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return createHash("sha256").update(`${secret()}:${ip}`).digest("base64url");
}

function cookieCount(req: NextRequest) {
  const [day, count, mac] = (req.cookies.get(COOKIE)?.value ?? "").split(".");
  if (!mac || day !== today()) return 0;
  const a = Buffer.from(mac);
  const b = Buffer.from(sign(`${day}.${count}`));
  return a.length === b.length && timingSafeEqual(a, b) ? Number(count) : 0;
}

const used = (req: NextRequest) => Math.max(cookieCount(req), byIp.get(ipKey(req)) ?? 0);

export function allowance(req: NextRequest): Allowance {
  const limit = dailyLimit();
  return { aiOn: Boolean(process.env.ANTHROPIC_API_KEY), limit, left: Math.max(0, limit - used(req)), resetAt: resetAt() };
}

/** Reserves one request up front, so parallel calls can't slip past. Null means the limit is reached. */
export function reserve(req: NextRequest) {
  const count = used(req);
  if (count >= dailyLimit()) return null;
  const key = ipKey(req);
  byIp.set(key, count + 1);
  return {
    /** Records the spent request on the visitor's cookie. */
    charge(res: NextResponse) {
      const value = `${today()}.${count + 1}`;
      res.cookies.set(COOKIE, `${value}.${sign(value)}`, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/api",
        expires: new Date(resetAt()),
      });
      return res;
    },
    /** Gives the request back when the AI was never reached. */
    refund() {
      byIp.set(key, Math.max(0, (byIp.get(key) ?? 1) - 1));
    },
  };
}
