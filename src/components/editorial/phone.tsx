/** A phone with real thickness: the body is a stack of thin slices in 3D space, lit from the top left. */
export function Phone({ children, className = "", transform }: { children: React.ReactNode; className?: string; transform: string }) {
  const depth = 22;
  return (
    <div className={className} style={{ perspective: "2600px" }}>
      <div className="relative h-[800px] w-[392px] transform-3d" style={{ transform }}>
        <div className="absolute -inset-2 rounded-[70px] bg-black opacity-45 blur-[46px]" style={{ transform: "translate3d(46px, 70px, -110px)" }} />
        {Array.from({ length: depth }, (_, i) => (
          <div key={i} className="absolute inset-0 rounded-[60px]" style={{ transform: `translateZ(${i - depth}px)`, background: i === 0 || i === depth - 1 ? "#8b90a6" : i % depth > 15 ? "#c3c7d6" : "#a4a9bc" }} />
        ))}
        <div className="absolute inset-0 rounded-[60px] border-[3px] border-[#d9dce7] bg-[#0b0c16] p-[10px]">
          <div className="relative h-full overflow-hidden rounded-[48px] bg-[#f1f2f6]">
            <div className="absolute left-1/2 top-3 z-10 h-[30px] w-[108px] -translate-x-1/2 rounded-full bg-[#0b0c16]" />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
