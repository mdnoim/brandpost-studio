"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AiErrorBody, AiRequest, Allowance, ContentResult, PlanResult, StrategyResult } from "./api-types";
import type { Brand } from "./types";

type ResultOf<T extends AiRequest["task"]> = T extends "strategy" ? StrategyResult : T extends "content" ? ContentResult : PlanResult;

/** Sends one AI task and tracks its state. Resolves to null when it fails. */
export function useAi() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AiErrorBody | null>(null);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const run = useCallback(async <R extends AiRequest>(body: R): Promise<ResultOf<R["task"]> | null> => {
    abort.current?.abort();
    const ctl = (abort.current = new AbortController());
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: ctl.signal,
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) return data as ResultOf<R["task"]>;
      setError(data?.error ? (data as AiErrorBody) : { error: "ai_failed", message: "Something went wrong. Nothing was changed. Try again." });
    } catch {
      if (!ctl.signal.aborted) setError({ error: "offline", message: "You seem to be offline. Your work is saved. Try again once you’re connected." });
    } finally {
      if (abort.current === ctl) setBusy(false);
    }
    return null;
  }, []);

  return { run, busy, error, clear: useCallback(() => setError(null), []) };
}

export function useAllowance() {
  const [value, setValue] = useState<Allowance | null>(null);
  useEffect(() => {
    const ctl = new AbortController();
    fetch("/api/ai", { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then(setValue)
      .catch(() => {});
    return () => ctl.abort();
  }, []);
  return value;
}

/** Only the words go to the server. Photo, colors and fonts stay here. */
export function aiBrand(b: Brand): AiRequest["brand"] {
  const { role, name, headline, industry, audiences, audienceNote, aim, offer, tone, words, examples } = b;
  return { role: role ?? "other", name, headline, industry, audiences, audienceNote, aim: aim ?? "authority", offer, tone: tone ?? "direct", words: [...words], examples: [...examples] };
}
