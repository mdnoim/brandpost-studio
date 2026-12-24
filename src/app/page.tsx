import Link from "next/link";
import { FeedPost } from "@/components/editorial/feed-post";
import { Arrow, Chip, Logo } from "@/components/editorial/kit";
import { roundButton } from "@/components/editorial/round-button";
import { Phone } from "@/components/editorial/phone";
import { FrameworkDesign, TipsDesign } from "@/components/post-designs";
import { QuoteCard } from "@/components/quote-card";
import { coach } from "@/data/samples/coach";
import { consultant } from "@/data/samples/consultant";
import { founder } from "@/data/samples/founder";

export default function Login() {
  return (
    <div className="stage flex min-h-dvh flex-col overflow-hidden text-black lg:h-dvh lg:min-h-[760px]">
      <header className="flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8">
        <Logo className="text-[22px]" />
        <Chip tone="line">Concept project</Chip>
      </header>

      <main className="relative flex-1 px-5 pt-12 sm:px-10 lg:pt-[7vh]">
        <h1 className="display text-stage-title text-[clamp(56px,8.5vw,136px)] !font-[640]">
          Grow your <span className="accent-serif lg:whitespace-nowrap">personal brand</span>
          <span className="mt-[0.16em] flex items-center gap-[0.2em]">
            <span className="text-[0.72em]">on</span>
            <span className="rounded-full bg-(--stage-pill) px-[0.36em] pb-[0.17em] pt-[0.13em] text-[0.86em] tracking-[-0.025em] text-(--stage-pill-text)">LinkedIn</span>
          </span>
        </h1>
        <div className="relative z-10 mt-8 max-w-[350px] lg:mt-[7vh]">
          <p className="text-[17px] leading-[1.5] text-stage-text">Set up your brand once. Get thirty days of posts that sound like you, ready to edit.</p>
          <Link href="/start" className="group mt-8 inline-flex items-center gap-5 rounded-full text-[19px] font-semibold focus-visible:outline-black">
            <span className={`${roundButton} size-[76px] group-hover:bg-black-soft`}><Arrow className="size-8 transition-transform duration-200 group-hover:translate-x-1" /></span>
            Enter demo
          </Link>
        </div>

        <div aria-hidden className="pointer-events-none relative mt-4 h-[430px] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
          <div className="absolute left-[-4%] top-[210px] w-[170px] rotate-[-9deg] shadow-paper lg:left-[27%] lg:top-[62%] lg:w-[250px]"><TipsDesign brand={coach.brand} number="7" text="things to hand over before you hire a manager" /></div>
          <div className="absolute right-[-12%] top-[120px] w-[170px] rotate-[11deg] shadow-paper lg:right-[3%] lg:top-[40%] lg:w-[270px]"><FrameworkDesign brand={consultant.brand} title="Rewrite your About page" steps={["Facts", "Order", "Verbs", "Proof"]} done={2} /></div>
          <Phone className="absolute left-1/2 top-0 origin-top -translate-x-1/2 scale-[0.68] lg:left-auto lg:right-[17%] lg:top-[31%] lg:translate-x-0 lg:scale-100" transform="rotateX(24deg) rotateY(-16deg) rotateZ(13deg)">
            <div className="flex h-[58px] items-center justify-between px-8 text-[15px] font-semibold text-[#191919]"><span>9:41</span><span className="h-3 w-6 rounded-[4px] border-[1.5px] border-[#191919] p-px"><span className="block h-full w-3/4 rounded-[1px] bg-[#191919]" /></span></div>
            <FeedPost brand={founder.brand} hook={founder.posts[6][0]} body="Wet hands. Noise. Thirty seconds between tickets." visual={<QuoteCard brand={founder.brand} text={founder.posts[6][0]} />} />
            <FeedPost className="mt-2" brand={coach.brand} hook={coach.posts[7][0]} body="" />
          </Phone>
          <Chip className="absolute left-[2%] top-[10px] rotate-[-4deg] shadow-panel lg:left-[41%] lg:top-[56%]">Save for later</Chip>
          <Chip tone="black" className="absolute right-[2%] top-[362px] rotate-[5deg] shadow-panel lg:right-[5%] lg:top-[86%]">Swipe right <Arrow className="size-3.5" /> See more</Chip>
        </div>
      </main>
      <p className="relative z-10 px-5 pb-5 text-[13px] text-stage-text max-lg:bg-(--stage-to) max-lg:pt-4 sm:px-10 sm:pb-8 lg:max-w-[300px]">Not made by or linked to LinkedIn. Your work stays in this browser.</p>
    </div>
  );
}
