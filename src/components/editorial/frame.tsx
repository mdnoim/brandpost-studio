"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStudio } from "@/lib/store";
import { useWorkspace } from "@/lib/use-workspace";
import { LogOut } from "../log-out";
import { Portrait } from "../ui";
import { Chip, Logo } from "./kit";

const NAV: [string, string, string][] = [
  ["/calendar", "Calendar", "M4 6.500h16v13.500H4zM4 11h16M8.500 3.500v5M15.500 3.500v5"],
  ["/strategy", "Strategy", "M5 20V10M12 20V4M19 20v-7"],
  ["/brand", "Brand", "M12 12.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.8-3.600 3.700-5.500 7.500-5.500s6.700 1.900 7.500 5.500"],
  ["/export", "Export", "M12 4v11.500M7 11l5 5 5-5M4.500 20h15"],
  ["/settings", "Settings", "M4 8h9M17.500 8H20M4 16h2.500M11 16h9M15.200 10.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM8.700 18.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400z"],
];

export function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { saveFailed } = useStudio();
  const ws = useWorkspace();
  const on = (href: string) => path === href || path.startsWith(`${href}/`);
  // The pages of a single post start on white, every other page on blue.
  const onWhite = ws?.plan?.posts.some((p) => path.startsWith(`/calendar/${p.id}`)) ?? false;
  return (
    <div className="min-h-dvh bg-white pb-[84px] text-black lg:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <header className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-[1440px] items-center justify-between px-5 pt-5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-10 lg:pt-7">
        <Logo className={onWhite ? "" : "text-white"} />
        <nav aria-label="Main" className="hidden rounded-full border border-hair bg-white p-1 text-black lg:flex">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} aria-current={on(href) ? "page" : undefined} className={`flex h-10 items-center rounded-full px-5 text-[15px] font-medium focus-visible:outline-black ${on(href) ? "bg-black text-white" : "hover:bg-tint"}`}>{label}</Link>
          ))}
        </nav>
        {ws && (
          <div className="flex items-center gap-2 justify-self-end">
          <Link href="/start" aria-label={`${ws.brand.name}. Switch profile`} className="flex items-center gap-2.5 rounded-full border border-hair bg-white p-1 text-[15px] font-medium focus-visible:outline-black xl:pr-4 lg:hover:border-black">
            <Portrait brand={ws.brand} className="size-9" /><span className="max-w-[140px] truncate max-xl:hidden">{ws.brand.name}</span>
          </Link>
          <LogOut ws={ws} header />
          </div>
        )}
      </header>
      <main id="main">
        {ws ? <div key={ws.id}>{children}</div> : <div className="stage h-dvh"><span className="sr-only">Loading your work</span></div>}
        {saveFailed && <p role="alert" className="mx-5 mt-4 font-semibold lg:mx-10">This browser isn’t saving your work. Private windows and full storage can cause this.</p>}
      </main>
      <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-3 px-5 py-8 text-[13px] text-quiet lg:px-10"><Chip>Concept project</Chip>Not made by or linked to LinkedIn.</footer>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-hair bg-white px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 lg:hidden">
        {NAV.map(([href, label, d]) => (
          <Link key={href} href={href} aria-current={on(href) ? "page" : undefined} className={`flex flex-col items-center gap-1 rounded-card text-[12px] font-medium ${on(href) ? "text-black" : "text-quiet"}`}>
            <span className={`grid h-8 w-12 place-items-center rounded-full ${on(href) ? "bg-brand text-white" : ""}`}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg></span>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
