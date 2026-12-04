export function Sky() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-slate-100 dark:bg-[#070b16]">
      <div className="absolute -left-40 -top-48 size-[42rem] rounded-full bg-sky-300/45 blur-[130px] dark:bg-sky-500/15" />
      <div className="absolute -right-48 top-1/4 size-[38rem] rounded-full bg-indigo-300/35 blur-[130px] dark:bg-indigo-500/15" />
      <div className="absolute -bottom-40 left-1/3 size-[32rem] rounded-full bg-amber-200/35 blur-[120px] dark:bg-amber-400/10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_20%,rgba(148,163,184,0.18)_100%)] dark:bg-[radial-gradient(ellipse_at_top,transparent_20%,rgba(2,6,23,0.85)_100%)]" />
    </div>
  )
}
