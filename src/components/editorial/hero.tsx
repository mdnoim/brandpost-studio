export const heroTitle = "display text-stage-title text-[clamp(48px,5.6vw,80px)]";

/** The blue band at the top of a page. The first panel below overlaps it. */
export function Hero({ title, children, visual }: { title: React.ReactNode; children?: React.ReactNode; visual?: React.ReactNode }) {
  return (
    <section className="stage overflow-hidden">
      <div className="relative mx-auto max-w-[1440px] px-5 pb-28 pt-[104px] lg:px-10 lg:pb-36 lg:pt-[136px]">
        <h1 className={heroTitle}>{title}</h1>
        {children && <div className="mt-6 max-w-[52ch] text-[17px] text-stage-text">{children}</div>}
        {visual && <div aria-hidden className="pointer-events-none absolute right-10 top-[120px] hidden h-full w-[470px] xl:block">{visual}</div>}
      </div>
    </section>
  );
}

export function Page({ children }: { children: React.ReactNode }) {
  return <div className="relative z-10 mx-auto -mt-16 max-w-[1440px] px-5 lg:-mt-20 lg:px-10">{children}</div>;
}
