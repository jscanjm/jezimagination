import Link from "next/link";
import { ArrowUpRight, BarChart3, MonitorSmartphone, PlayCircle } from "lucide-react";
import { MediaFrame } from "@/components/MediaFrame";
import type { SettingsView } from "@/lib/types";

const CHIP_ICONS = [BarChart3, PlayCircle, MonitorSmartphone];
const CHIP_POS = [
  "left-[2%] top-[8%] lg:-left-[6%]",
  "-left-[4%] top-[38%] lg:-left-[14%]",
  "right-[-2%] top-[22%] lg:-right-[6%]",
];

export function Swoosh({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 16" className={className} fill="none">
      <path d="M2 12C30 4 70 1 118 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M40 14c22-4 46-6 70-5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}

export function Hero({ settings }: { settings: SettingsView }) {
  const h = settings.content.hero;
  const chips = h.chips.filter(Boolean).slice(0, 3);
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* soft organic background shapes */}
      <div aria-hidden className="pointer-events-none absolute -left-40 top-40 h-[420px] w-[420px] rounded-full bg-beige/50 blur-2xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-40 h-[640px] w-[640px] rounded-full bg-sand" />

      <div className="container-x relative grid items-center gap-10 pb-14 pt-6 md:grid-cols-[55fr_45fr] md:gap-6 md:pb-16 lg:pt-10">
        <div className="animate-fade-up">
          <p className="eyebrow text-espresso/80">{h.eyebrow}</p>
          <h1 id="hero-title" className="mt-5 text-hero font-medium">{h.headline}</h1>
          <p className="relative mt-4 max-w-[560px] font-serif text-[clamp(1.6rem,1.2rem+1.3vw,2.4rem)] leading-[1.15] text-mocha">
            {h.subheadline}
            <Swoosh className="ml-2 inline-block h-4 w-24 translate-y-1 text-caramel" />
          </p>
          <p className="mt-6 max-w-[480px] leading-relaxed text-ink">{h.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/work" className="btn-primary">
              Explore My Work <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/about" className="btn-outline">Get to Know Me</Link>
          </div>
          {h.currentlyExploring && (
            <p className="mt-7 flex items-center gap-2 text-xs text-muted">
              <span aria-hidden className="h-2 w-2 rounded-full bg-caramel" />
              Currently exploring: {h.currentlyExploring}
            </p>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[460px] animate-fade-up [animation-delay:120ms]">
          <div aria-hidden className="absolute inset-x-[6%] bottom-0 top-[6%] rounded-t-full bg-beige" />
          <MediaFrame
            asset={settings.hero}
            label="Hero portrait"
            priority
            sizes="(min-width: 768px) 460px, 90vw"
            rounded="rounded-t-full rounded-b-[28px]"
            className="relative aspect-[4/5] w-full"
          />
          {chips.map((c, i) => {
            const Icon = CHIP_ICONS[i];
            return (
              <div
                key={c}
                className={`absolute hidden items-center gap-3 rounded-xl border border-white/70 bg-cream/90 px-4 py-3 shadow-soft backdrop-blur sm:flex ${CHIP_POS[i]}`}
              >
                <Icon className="h-6 w-6 text-mocha" strokeWidth={1.5} aria-hidden />
                <span className="max-w-[92px] text-[13px] leading-tight text-espresso">{c}</span>
              </div>
            );
          })}
          <ul className="mt-4 flex flex-wrap justify-center gap-2 sm:hidden">
            {chips.map((c) => (
              <li key={c} className="chip bg-sand px-3 py-1 text-xs">{c}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
