import Anthropic from "@anthropic-ai/sdk";
import { NextResponse, type NextRequest } from "next/server";
import { AiOutputError, drawPost, readLook, readLooks, writeContent, writePlan, writePrompt, writeStrategy } from "@/lib/ai";
import { aiRequest, type AiErrorBody } from "@/lib/api-types";
import { allowance, reserve } from "@/lib/demo-limit";

export const maxDuration = 300;

const fail = (status: number, body: AiErrorBody) => NextResponse.json(body, { status });

/** How many AI requests this visitor has left today. */
export async function GET(req: NextRequest) {
  return NextResponse.json(allowance(req), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  // Only this site’s own pages may spend the key.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail(403, { error: "bad_request", message: "This request didn’t come from the app." });

  const raw = await req.text();
  if (raw.length > (/^\{"task":"draw"/.test(raw) ? 900_000 : /^\{"task":"looks?"/.test(raw) ? 410_000 : 100_000)) return fail(413, { error: "bad_request", message: "That’s too much text for one request." });
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    json = null;
  }
  const parsed = aiRequest.safeParse(json);
  if (!parsed.success) return fail(400, { error: "bad_request", message: "Some brand details are missing or too long. Check your brand setup and try again." });

  const { aiOn, limit, resetAt } = allowance(req);
  if (!aiOn) return fail(503, { error: "ai_off", message: "AI writing isn’t switched on for this copy of the demo." });

  const slot = reserve(req);
  if (!slot) return fail(429, { error: "demo_limit", message: "Demo limit reached", limit, resetAt });

  try {
    const data = parsed.data;
    const result = data.task === "draw" ? await drawPost(data) : data.task === "look" ? await readLook(data) : data.task === "prompt" ? await writePrompt(data) : data.task === "looks" ? await readLooks(data) : data.task === "strategy" ? await writeStrategy(data) : data.task === "content" ? await writeContent(data) : await writePlan(data);
    return slot.charge(NextResponse.json(result));
  } catch (e) {
    const failed = fail(502, { error: "ai_failed", message: "The AI didn’t return a usable answer. Nothing was changed. Try again." });
    if (e instanceof AiOutputError) return slot.charge(failed);
    slot.refund();
    console.error("AI request failed:", e instanceof Anthropic.APIError ? `${e.status} ${e.type ?? ""}` : e);
    if (e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && (e.status ?? 0) >= 500))
      return fail(503, { error: "ai_failed", message: "The AI is busy right now. Nothing was changed. Try again in a minute." });
    return fail(502, { error: "ai_failed", message: "The AI couldn’t be reached. Nothing was changed. Try again in a minute." });
  }
}
