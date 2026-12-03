import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MediaFrame } from "@/components/MediaFrame";
import { Markdown } from "@/components/site/Markdown";
import { getSettings } from "@/lib/data";
import type { TimelineItem } from "@/lib/types";

export const revalidate = 300;
export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };

function Timeline({ title, items }: { title: string; items: TimelineItem[] }) {
  if (!items.length) return null;
  return (
    <section className="grid gap-6 border-t border-line py-12 md:grid-cols-[1fr_2.5fr]">
      <h2 className="text-h3">{title}</h2>
      <ol className="relative space-y-8 border-l border-caramel/50 pl-7">
        {items.map((it, i) => (
          <li key={i} className="relative">
            <span aria-hidden className="absolute -left-[33px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-cream bg-mocha" />
            {it.period && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mocha">{it.period}</p>}
            <h3 className="mt-1 font-sans text-base font-semibold text-espresso">{it.title}</h3>
            {it.place && <p className="text-sm text-muted">{it.place}</p>}
            {it.note && <p className="mt-2 text-sm leading-relaxed text-ink/90">{it.note}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function AboutPage() {
  const s = await getSettings();
  const a = s.content.about;
  const bio = s.bio_long || s.content.aboutPreview.body;
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-56 h-[520px] w-[520px] rounded-full bg-sand" />
        <div className="container-x relative grid items-center gap-12 pb-16 pt-10 md:grid-cols-[1.1fr_.9fr] md:pt-16">
          <div>
            <p className="eyebrow">About me</p>
            <h1 className="mt-4 text-[clamp(2.4rem,1.6rem+2.6vw,3.75rem)] leading-[1.05]">{a.heading}</h1>
            <p className="mt-4 font-serif text-xl text-mocha">
              {s.full_name} — known as {s.display_name}. {s.positioning}.
            </p>
            {a.intro && <p className="mt-5 max-w-xl leading-relaxed">{a.intro}</p>}
            <Markdown className="prose-jezka mt-6 max-w-xl prose-p:text-base">{bio}</Markdown>
            <Link href="/contact" className="btn-primary mt-8">
              Work with me <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <MediaFrame asset={s.aboutPhoto} label="About photo" priority className="aspect-[4/5] w-full max-w-[460px] justify-self-center shadow-soft" sizes="(min-width: 768px) 460px, 90vw" />
        </div>
      </section>

      <div className="container-x pb-20">
        <Timeline title="Experience" items={a.experience} />
        <Timeline title="Education" items={a.education} />
        <Timeline title="Leadership" items={a.leadership} />
        {a.philosophy && (
          <section className="grid gap-6 border-t border-line py-12 md:grid-cols-[1fr_2.5fr]">
            <h2 className="text-h3">Working philosophy</h2>
            <Markdown className="prose-jezka prose-p:text-base">{a.philosophy}</Markdown>
          </section>
        )}
        {a.interests.length > 0 && (
          <section className="grid gap-6 border-t border-line py-12 md:grid-cols-[1fr_2.5fr]">
            <h2 className="text-h3">Interests</h2>
            <ul className="flex flex-wrap gap-2">
              {a.interests.map((i) => <li key={i} className="chip px-4 py-1.5 text-sm">{i}</li>)}
            </ul>
          </section>
        )}
        <section className="grid gap-6 border-t border-line py-12 md:grid-cols-[1fr_2.5fr]">
          <h2 className="text-h3">What I bring</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {[...s.content.expertise.primary, ...s.content.expertise.supporting].map((e) => (
              <li key={e.title} className="card bg-white/50 p-5">
                <h3 className="font-sans text-sm font-semibold text-espresso">{e.title}</h3>
                <p className="mt-1 text-sm text-muted">{e.description}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
