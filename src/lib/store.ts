"use client";

import { get, set } from "idb-keyval";
import { useSyncExternalStore } from "react";
import { SAMPLES, buildSample } from "@/data/samples";
import { ensureFont, onFontReady } from "./fonts";
import { emptyBrand } from "./options";
import type { Art, Brand, Part, Plan, PlanPost, PostContent, Slide, Strategy, Workspace } from "./types";

/** Everything lives in this browser (IndexedDB, so headshots fit). Nothing is sent to a database. */
const KEY = "brandpost-studio:v1";
const OWN_ID = "mine";
/** Everyone who set up a brand in this browser, newest first. */
export const ownProfiles = (all: Record<string, Workspace>) => Object.values(all).filter((w) => !w.sample).sort((a, b) => b.id.localeCompare(a.id, "en", { numeric: true }));
const blankProfile = (id: string): Workspace => ({ id, sample: false, setupDone: false, brand: emptyBrand(), strategy: null, plan: null });

interface Saved {
  activeId: string | null;
  workspaces: Record<string, Workspace>;
}
interface State extends Saved {
  ready: boolean;
  saveFailed: boolean;
}

const initial: State = { ready: false, saveFailed: false, activeId: null, workspaces: {} };
let state = initial;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
let started = false;

const emit = () => listeners.forEach((l) => l());
const loadFonts = () => Object.values(state.workspaces).forEach((w) => [w.brand.font, ...(w.brand.reference?.set ?? []).map((s) => s.font), ...(w.plan?.posts ?? []).flatMap((p) => (p.art ? Object.values(p.art.fonts) : []))].forEach((f) => f && void ensureFont(f)));

async function flush() {
  if (!timer) return;
  clearTimeout(timer);
  timer = undefined;
  let failed = false;
  try {
    await set(KEY, { activeId: state.activeId, workspaces: state.workspaces } satisfies Saved);
  } catch {
    failed = true;
  }
  if (failed !== state.saveFailed) {
    state = { ...state, saveFailed: failed };
    emit();
  }
}

function commit(next: Partial<Saved>) {
  state = { ...state, ...next };
  loadFonts();
  emit();
  // Not reset on each change, so steady typing is still saved as it happens.
  timer ??= setTimeout(flush, 120);
}

function start() {
  if (started) return;
  started = true;
  get<Saved>(KEY)
    .then((saved) => (state = { ...state, ...saved, ready: true }))
    .catch(() => (state = { ...state, ready: true, saveFailed: true }))
    .finally(() => {
      loadFonts();
      emit();
    });
  // Type sizes depend on how wide a font runs, so designs are drawn again once it's here.
  onFontReady(() => {
    state = { ...state };
    emit();
  });
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush());
}

function subscribe(l: () => void) {
  start();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useStudio() {
  const s = useSyncExternalStore(subscribe, () => state, () => initial);
  return { ...s, workspace: s.activeId ? (s.workspaces[s.activeId] ?? null) : null };
}

function patch(id: string, change: (w: Workspace) => Workspace) {
  const w = state.workspaces[id];
  if (w) commit({ workspaces: { ...state.workspaces, [id]: change(w) } });
}
/** Whole-profile changes are saved straight away. */
function put(w: Workspace) {
  commit({ activeId: w.id, workspaces: { ...state.workspaces, [w.id]: w } });
  void flush();
}

export const actions = {
  /** Opens a sample, keeping any changes made to it earlier. */
  openSample(id: string) {
    const existing = state.workspaces[id];
    const sample = SAMPLES.find((s) => s.id === id);
    if (existing) put(existing);
    else if (sample) put(buildSample(sample));
  },
  /** Back to a profile someone set up here earlier. */
  openOwn(id: string) {
    const own = state.workspaces[id];
    if (own) put(own);
  },
  /** An empty profile for a new person. Earlier profiles stay as they are. */
  startNew() {
    // One that was opened and left without an answer is used again.
    const unused = ownProfiles(state.workspaces).find((w) => JSON.stringify(w.brand) === JSON.stringify(emptyBrand()));
    put(blankProfile(unused?.id ?? `${OWN_ID}-${Date.now()}`));
  },
  /** Empties one profile so the same person can begin again. */
  startOver(id: string) {
    put(blankProfile(id));
  },
  resetSample(id: string) {
    const sample = SAMPLES.find((s) => s.id === id);
    if (sample) put(buildSample(sample));
  },
  /** Closes the open profile. With `forget`, its work is deleted from this browser too. */
  logOut(forget: boolean) {
    const id = state.activeId;
    if (id && forget) actions.remove(id);
    else commit({ activeId: null });
    void flush();
  },
  /** Deletes a profile, or a sample's changes, from this browser. */
  remove(id: string) {
    commit({ activeId: state.activeId === id ? null : state.activeId, workspaces: Object.fromEntries(Object.entries(state.workspaces).filter(([k]) => k !== id)) });
    void flush();
  },
  setBrand(id: string, change: Partial<Brand>) {
    patch(id, (w) => ({ ...w, brand: { ...w.brand, ...change } }));
  },
  finishSetup(id: string) {
    patch(id, (w) => ({ ...w, setupDone: true }));
  },
  setStrategy(id: string, strategy: Strategy) {
    patch(id, (w) => ({ ...w, strategy }));
  },
  changeStrategy(id: string, change: Partial<Strategy>) {
    patch(id, (w) => (w.strategy ? { ...w, strategy: { ...w.strategy, ...change } } : w));
  },
  setPlan(id: string, plan: Plan) {
    patch(id, (w) => ({ ...w, plan }));
    void flush();
  },
  /** Every change made here is recorded as the user's own, so regeneration leaves it alone. */
  editPost(id: string, postId: string, change: Partial<Pick<PlanPost, "hook" | "angle" | "pillarId" | "format" | "date" | "video">>) {
    changePosts(id, (p) => (p.id === postId ? touch({ ...withHook(p, change.hook), ...change }, Object.keys(change) as PlanPost["edited"]) : p));
  },
  /** Kept apart from edited fields, so rewriting still works on the rest of the post. */
  setPostPhoto(id: string, postId: string, photo: string | null) {
    changePosts(id, (p) => (p.id === postId ? { ...p, photo } : p));
  },
  /** Design, prompt or nothing, with the prompt itself. */
  setPostVisual(id: string, postId: string, x: Pick<Partial<PlanPost>, "visual" | "brief" | "prompt">) {
    changePosts(id, (p) => (p.id === postId ? { ...p, ...x } : p));
  },
  /** A design drawn by Claude. Null goes back to the simple one. */
  setPostArt(id: string, postId: string, art: Art | null) {
    changePosts(id, (p) => (p.id === postId ? { ...p, art } : p));
    void flush();
  },
  /** Null goes back to taking turns. */
  setPostStyle(id: string, postId: string, style: number | null) {
    changePosts(id, (p) => (p.id === postId ? { ...p, style, art: null } : p));
  },
  editContent(id: string, postId: string, change: Partial<Omit<PostContent, "hooks">>) {
    changePosts(id, (p) => (p.id === postId ? touch({ ...p, content: { ...contentOf(p), ...change } }, Object.keys(change) as PlanPost["edited"]) : p));
  },
  /**
   * Saves what the AI wrote. A part the user edited is only replaced when they asked for that
   * exact part. Returns the posts as they were, for undo.
   */
  applyWriting(id: string, written: Record<string, Writing>, asked?: Part): PlanPost[] {
    const before = state.workspaces[id]?.plan?.posts.filter((p) => written[p.id]) ?? [];
    changePosts(id, (p) => {
      const w = written[p.id];
      if (!w) return p;
      const may = (x: Part) => x === asked || !p.edited.includes(x);
      let next = p;
      if (w.hooks && may("hook")) next = { ...withHook(p, w.hooks[0]), hook: w.hooks[0], content: { ...contentOf(withHook(p, w.hooks[0])), hooks: w.hooks } };
      const parts = Object.fromEntries(Object.entries(w).filter(([k, v]) => k !== "hooks" && v != null && may(k as Part)));
      return { ...next, content: { ...contentOf(next), ...parts }, edited: asked ? p.edited.filter((x) => x !== asked) : p.edited };
    });
    void flush();
    return before;
  },
  markExported(id: string, prints: Record<string, string>) {
    patch(id, (w) => ({ ...w, exported: { ...w.exported, ...prints } }));
    void flush();
  },
  restorePosts(id: string, posts: PlanPost[]) {
    const old = new Map(posts.map((p) => [p.id, p]));
    changePosts(id, (p) => old.get(p.id) ?? p);
  },
};

export type Writing = Partial<PostContent>;

export const contentOf = (p: PlanPost): PostContent => p.content ?? { hooks: [p.hook], caption: "", cta: "", hashtags: "", firstComment: "" };

const touch = (p: PlanPost, fields: PlanPost["edited"]): PlanPost => ({ ...p, edited: [...new Set([...p.edited, ...fields])] });

/** Designs that quote the hook follow it when it changes. */
function withHook(p: PlanPost, hook?: string): PlanPost {
  if (hook === undefined || !p.content) return p;
  const c = p.content;
  const follow = (s: Slide) => (s.title === p.hook ? { ...s, title: hook } : s);
  // Picking another option keeps the list as it is. Typing changes the option that was chosen.
  const hooks = c.hooks.includes(hook) ? c.hooks : c.hooks.map((h) => (h === p.hook ? hook : h));
  return { ...p, content: { ...c, hooks, ...(c.design && { design: follow(c.design) }), ...(c.slides && { slides: c.slides.map((s, i) => (i ? s : follow(s))) }) } };
}

function changePosts(id: string, change: (p: PlanPost) => PlanPost) {
  patch(id, (w) => (w.plan ? { ...w, plan: { ...w.plan, posts: w.plan.posts.map(change).sort((a, b) => a.date.localeCompare(b.date)) } } : w));
}
