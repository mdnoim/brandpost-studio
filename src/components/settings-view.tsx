"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { actions } from "@/lib/store";
import { useAllowance } from "@/lib/use-ai";
import { useWorkspace } from "@/lib/use-workspace";
import { Hero, Page } from "./editorial/hero";
import { Chip } from "./editorial/kit";
import { LogOut } from "./log-out";
import { Button, Confirm } from "./ui";

export function SettingsView() {
  const ws = useWorkspace();
  const ai = useAllowance();
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  if (!ws) return null;

  const rows: [string, React.ReactNode, React.ReactNode?][] = [
    ["Profile", <>You’re working as {ws.brand.name}{ws.sample ? ", a fictional sample profile. The portrait that comes with it is made with AI" : ""}.</>, <Button key="s" variant="secondary" onClick={() => router.push("/start")}>Switch profile</Button>],
    ["Log out", ws.sample ? "Close this sample, so someone else can start." : "Close your profile, so someone else can start with their own.", <LogOut key="l" ws={ws} />],
    [
      "AI requests",
      !ai ? "Checking what’s left today." : !ai.aiOn ? "AI writing isn’t switched on for this copy of the demo. Everything else works." : `${ai.left} of ${ai.limit} left today. Writing pillars, a full plan or reading an inspiration image uses one request.`,
    ],
    ["Your data", "Your brand, photo and plan are saved in this browser only. When you ask the AI to write, your brand words go to Anthropic’s Claude. When you add an inspiration image, it goes to Claude too, so it can read the style. Your own photos and voice recordings are never sent. Fonts you pick come from Google Fonts. Downloading a video tells Remotion, the video tool, that one was made on this site, and nothing about the post."],
    [
      ws.sample ? "Reset sample" : "Start over",
      ws.sample ? "Put this sample back to how it was, with dates starting next Monday." : "Clear your brand, strategy and plan from this browser.",
      <Button key="r" variant="secondary" onClick={() => setAsking(true)}>{ws.sample ? "Reset sample" : "Clear my work"}</Button>,
    ],
    ["About", "Brandpost Studio is a portfolio piece. It isn’t made by or linked to LinkedIn.", <Chip key="c">Concept project</Chip>],
  ];

  return (
    <>
      <Hero title={<><span className="text-[0.84em]">Your</span> <span className="accent-serif !text-[1.5em]">settings</span></>} />
      <Page>
        <dl className="panel divide-y divide-hair">
          {rows.map(([title, body, action]) => (
            <div key={title} className="grid items-center gap-x-10 gap-y-3 px-5 py-6 sm:px-8 lg:min-h-[104px] lg:grid-cols-[230px_minmax(0,1fr)_auto]">
              <dt className="font-display text-[24px] font-semibold leading-none tracking-[-0.022em]">{title}</dt>
              <dd className="max-w-[60ch] text-quiet">{body}</dd>
              {action && <dd>{action}</dd>}
            </div>
          ))}
        </dl>
      </Page>
      <Confirm
        open={asking}
        onClose={() => setAsking(false)}
        title={ws.sample ? "Reset this sample?" : "Clear your work?"}
        body={ws.sample ? `Your changes to ${ws.brand.name}’s profile will be lost.` : "Your brand, strategy and plan will be deleted from this browser. This can’t be undone."}
        action={ws.sample ? "Reset sample" : "Clear my work"}
        onConfirm={() => {
          if (ws.sample) actions.resetSample(ws.id);
          else {
            actions.startOver(ws.id);
            router.push("/setup");
          }
        }}
      />
    </>
  );
}
