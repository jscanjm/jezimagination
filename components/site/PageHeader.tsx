export function PageHeader({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-56 h-[520px] w-[520px] rounded-full bg-sand" />
      <div className="container-x relative pb-10 pt-10 md:pb-14 md:pt-16">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-[clamp(2.4rem,1.6rem+2.6vw,3.75rem)] leading-[1.05]">{title}</h1>
        {intro && <p className="mt-5 max-w-xl leading-relaxed text-ink/90">{intro}</p>}
        {children}
      </div>
    </header>
  );
}
