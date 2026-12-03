import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Clapperboard,
  Code2,
  Leaf,
  MonitorSmartphone,
  Palette,
  Sparkle,
  Star,
  Users,
} from "lucide-react";
import { Hero, Swoosh } from "@/components/site/Hero";
import { Marquee } from "@/components/site/Marquee";
import { WorksGrid } from "@/components/site/WorksGrid";
import { PostCard, ProductCard, SectionIntro } from "@/components/site/Cards";
import { ContactForm } from "@/components/site/ContactForm";
import { MediaFrame } from "@/components/MediaFrame";
import { ToolGlyph } from "@/components/BrandIcons";
import { getMarqueeItems, getPosts, getProducts, getSelectedProjects, getSettings } from "@/lib/data";

export const revalidate = 300;

const HIGHLIGHT_ICONS = [Code2, Leaf, Star];
const SUPPORT_ICONS = [Palette, MonitorSmartphone, Users, CalendarDays];

export default async function HomePage() {
  const [settings, marquee, projects, posts, products] = await Promise.all([
    getSettings(),
    getMarqueeItems(),
    getSelectedProjects(4),
    getPosts({ limit: 6 }),
    getProducts({ limit: 3 }),
  ]);
  const c = settings.content;
  const featuredFirst = [...posts.filter((p) => p.featured), ...posts.filter((p) => !p.featured)].slice(0, 3);

  return (
    <>
      <Hero settings={settings} />
      <Marquee items={marquee} label={c.marqueeLabel} />

      {/* 04 — About preview */}
      <section aria-labelledby="about-title" className="container-x section-y">
        <div className="grid items-center gap-12 md:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="relative mx-auto w-full max-w-[420px] md:mx-0">
            <MediaFrame asset={settings.aboutPhoto} label="About photo" className="aspect-[5/4] w-full shadow-soft" sizes="(min-width: 768px) 420px, 90vw" />
            <div className="absolute -bottom-6 -left-3 rotate-[-6deg] rounded-sm bg-cream px-5 py-3 shadow-lift sm:-left-6">
              <span aria-hidden className="absolute -top-2 left-6 h-4 w-12 rotate-[-4deg] bg-caramel/40" />
              <p className="font-hand text-2xl leading-none text-espresso">{settings.display_name}</p>
              <p className="font-hand text-lg leading-tight text-mocha">({settings.full_name})</p>
            </div>
          </div>
          <div>
            <p className="eyebrow">{c.aboutPreview.eyebrow}</p>
            <h2 id="about-title" className="mt-3 text-h2">{c.aboutPreview.heading}</h2>
            <p className="mt-5 max-w-2xl leading-relaxed text-ink/90">{c.aboutPreview.body}</p>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {c.aboutPreview.highlights.slice(0, 3).map((h, i) => {
                const Icon = HIGHLIGHT_ICONS[i] ?? Sparkle;
                return (
                  <div key={h.title} className="sm:border-l sm:border-line sm:pl-5 sm:first:border-0 sm:first:pl-0">
                    <Icon className="h-5 w-5 text-mocha" strokeWidth={1.6} aria-hidden />
                    <p className="mt-2 text-sm font-semibold text-espresso">{h.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{h.text}</p>
                  </div>
                );
              })}
              <Link href="/about" className="btn-outline h-11 w-fit whitespace-nowrap px-5 sm:col-span-3">
                More About Me <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 05 — Expertise */}
      <section aria-labelledby="expertise-title" className="container-x pb-16 md:pb-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_3fr]">
          <SectionIntro id="expertise-title" eyebrow="Expertise" title={c.expertise.heading} intro={c.expertise.intro} />
          <div>
            <div className="grid gap-5 md:grid-cols-2">
              {c.expertise.primary.slice(0, 2).map((e, i) => {
                const dark = i === 0;
                const Icon = i === 0 ? BarChart3 : Clapperboard;
                const cat = i === 0 ? "Social Media Strategy" : "Content Creation";
                return (
                  <Link
                    key={e.title}
                    href={`/work?category=${encodeURIComponent(cat)}`}
                    className={`group relative flex min-h-[230px] flex-col overflow-hidden rounded-card p-7 shadow-soft transition-shadow hover:shadow-lift ${
                      dark ? "bg-gradient-to-br from-mocha to-espresso text-cream" : "bg-gradient-to-br from-[#D9C3A5] to-caramel text-espresso"
                    }`}
                  >
                    <span aria-hidden className={`absolute -right-16 -top-16 h-48 w-48 rounded-full ${dark ? "bg-white/5" : "bg-white/20"}`} />
                    <Icon className="h-8 w-8" strokeWidth={1.5} aria-hidden />
                    <h3 className={`mt-5 text-h3 ${dark ? "text-cream" : "text-espresso"}`}>{e.title}</h3>
                    <p className={`mt-2 max-w-sm text-sm leading-relaxed ${dark ? "text-cream/80" : "text-espresso/80"}`}>{e.description}</p>
                    <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                      <p className={`text-xs ${dark ? "text-cream/75" : "text-espresso/75"}`}>
                        {e.tags.join("  ·  ")}
                      </p>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform group-hover:translate-x-1 ${dark ? "bg-cream/15" : "bg-cream/60"}`}>
                        <ArrowRight className="h-4 w-4" aria-hidden />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {c.expertise.supporting.slice(0, 4).map((s, i) => {
                const Icon = SUPPORT_ICONS[i] ?? Sparkle;
                return (
                  <li key={s.title} className="card flex gap-3 bg-white/50 p-4">
                    <Icon className="h-6 w-6 shrink-0 text-mocha" strokeWidth={1.4} aria-hidden />
                    <div>
                      <h3 className="font-sans text-sm font-semibold text-espresso">{s.title}</h3>
                      <p className="mt-1 text-[12px] leading-snug text-muted">{s.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* 06 — Selected works */}
      <section aria-labelledby="works-title" className="container-x pb-16 md:pb-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_3fr]">
          <SectionIntro id="works-title" eyebrow="Selected works" title={c.works.heading} intro={c.works.intro} link={{ href: "/work", label: "Explore All Projects" }} />
          <WorksGrid projects={projects} />
        </div>
      </section>

      {/* 07 — Toolkit */}
      <section aria-labelledby="toolkit-title" className="container-x pb-16 md:pb-24">
        <div className="grid gap-8 rounded-[24px] bg-beige/60 p-7 md:p-9 lg:grid-cols-[0.8fr_3fr] lg:gap-8">
          <SectionIntro id="toolkit-title" eyebrow="My creative toolkit" title={c.toolkit.heading} intro={c.toolkit.intro} />
          <div className="grid gap-8 md:grid-cols-[repeat(3,auto)] md:justify-between md:gap-0">
            {c.toolkit.groups.map((g) => (
              <div key={g.name} className="md:border-l md:border-caramel/40 md:px-5">
                <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-mocha">{g.name}</h3>
                <ul className="mt-4 flex flex-wrap gap-2 lg:flex-nowrap">
                  {g.tools.map((t) => (
                    <li key={t.name} className="flex w-[68px] flex-col items-center text-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cream text-espresso shadow-soft">
                        <ToolGlyph name={t.name} />
                      </span>
                      <span className="mt-2 text-[12px] font-medium leading-tight text-espresso">{t.name}</span>
                      {t.note && <span className="text-[10px] text-muted">{t.note}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 08 — Digital shop preview */}
      {products.length > 0 && (
        <section aria-labelledby="shop-title" className="container-x pb-16 md:pb-24">
          <div className="grid gap-10 lg:grid-cols-[1fr_3fr]">
            <SectionIntro id="shop-title" eyebrow="Digital shop" title={c.shop.heading} intro={c.shop.intro} link={{ href: "/shop", label: "Visit the Shop" }} />
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* 09 — Journal preview */}
      <section aria-labelledby="journal-title" className="container-x pb-16 md:pb-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_3fr]">
          <SectionIntro id="journal-title" eyebrow="The journal by Jezka" title={c.journal.heading} intro={c.journal.intro} link={{ href: "/journal", label: "Explore All Articles" }} />
          {featuredFirst.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredFirst.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          ) : (
            <div className="flex items-center rounded-card border border-dashed border-caramel/60 bg-sand/60 p-8">
              <p className="font-serif text-lg text-espresso">First stories coming soon — creative notes, lessons from work, and little reminders.</p>
            </div>
          )}
        </div>
      </section>

      {/* 10 — Contact */}
      <section aria-labelledby="contact-title" className="relative overflow-hidden bg-sand">
        <div aria-hidden className="pointer-events-none absolute -right-32 -top-24 h-80 w-80 rounded-full border border-caramel/30" />
        <div className="container-x relative grid gap-10 py-16 md:py-20 lg:grid-cols-[1.1fr_.9fr_1.6fr] lg:items-start">
          <h2 id="contact-title" className="text-h2">
            {c.contact.headingTop}
            <Swoosh className="ml-1 inline-block h-3 w-10 -translate-y-4 rotate-[-30deg] text-caramel" />
            <br />
            {c.contact.headingBottom}
          </h2>
          <p className="max-w-xs text-sm leading-relaxed text-ink/90">{c.contact.blurb}</p>
          <ContactForm compact />
        </div>
      </section>
    </>
  );
}
