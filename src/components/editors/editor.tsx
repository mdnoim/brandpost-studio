"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { longDate } from "@/lib/dates";
import { hasEditor } from "@/lib/slides";
import { useWorkspace } from "@/lib/use-workspace";
import Link from "next/link";
import { Arrow } from "../editorial/kit";
import { SlidesEditor } from "./slides-editor";

const VideoEditor = dynamic(() => import("./video-editor").then((m) => m.VideoEditor), { ssr: false, loading: () => <p className="px-5 pt-32 text-quiet lg:px-10" role="status">Opening the video editor…</p> });

/** Picks the editor that fits the post's format. */
export function Editor({ id }: { id: string }) {
  const ws = useWorkspace();
  const router = useRouter();
  const index = ws?.plan?.posts.findIndex((p) => p.id === id) ?? -1;
  const post = ws?.plan?.posts[index];
  const none = ws && (!post || !hasEditor(post));
  useEffect(() => {
    if (none) router.replace(`/calendar/${id}`);
  }, [none, id, router]);
  if (!ws || !post || none) return null;
  return post.format === "video" ? <VideoEditor ws={ws} post={post} /> : <SlidesEditor key={post.id} ws={ws} post={post} index={index} />;
}

/** Artwork on the blue stage, controls beside it. */
export function EditorLayout({ date, id, title, stage, children }: { date: string; id: string; title: React.ReactNode; stage: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-x-14 px-5 pt-[84px] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:px-10 lg:pt-[104px]">
      <div className="lg:order-2 lg:pt-4">
        <Link href={`/calendar/${id}`} className="inline-flex items-center gap-2 text-[15px] font-medium hover:underline"><Arrow back className="size-4 text-brand" />{longDate(date)}</Link>
        <h1 className="display mt-7 text-[clamp(40px,4.7vw,68px)]">{title}</h1>
      </div>
      <div className="mt-8 lg:order-1 lg:row-span-2 lg:mt-0">
        <div className="stage flex flex-col items-center justify-center overflow-hidden rounded-panel px-4 py-7 sm:px-8 lg:sticky lg:top-6 lg:h-[calc(100dvh-48px)] lg:min-h-[640px]">{stage}</div>
      </div>
      <div className="space-y-10 pb-4 pt-9 lg:order-3">{children}</div>
    </div>
  );
}

export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex min-h-9 flex-wrap items-center justify-between gap-2"><h2 className="text-[24px] leading-none">{title}</h2>{action && <div className="flex gap-2">{action}</div>}</div>
      {children}
    </section>
  );
}
export const smallButton = "inline-flex h-9 shrink-0 items-center justify-center rounded-full border border-hair bg-white px-4 text-sm font-medium hover:border-black disabled:opacity-40 disabled:hover:border-hair";
