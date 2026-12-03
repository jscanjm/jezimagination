import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MediaFrame } from "@/components/MediaFrame";
import type { JournalView, ProductView, ProjectView } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/utils";

export function ProjectCard({ p, headingLevel = "h3" }: { p: ProjectView; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="group card relative flex flex-col overflow-hidden bg-white/70 transition-shadow duration-300 hover:shadow-lift">
      <MediaFrame asset={p.cover} label="Project cover" rounded="rounded-none" className="aspect-[4/3] w-full" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
      <div className="flex flex-1 flex-col p-5">
        <span className="chip self-start">{p.category}</span>
        <H className="mt-3 font-sans text-[15px] font-semibold leading-snug text-espresso">
          <Link href={`/work/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link>
        </H>
        {(p.summary || p.subtitle) && <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">{p.summary || p.subtitle}</p>}
        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted">
          <span>{[p.role, p.year].filter(Boolean).join(" · ")}</span>
          <ArrowRight className="h-4 w-4 text-espresso transition-transform group-hover:translate-x-1" aria-hidden />
        </div>
      </div>
    </article>
  );
}

/** Journal cover: uploaded image, or a typographic cover in brand colours (never stock). */
export function JournalCover({ post, className = "", sizes }: { post: JournalView; className?: string; sizes?: string }) {
  if (post.cover?.type === "image") {
    return (
      <div className={`relative overflow-hidden bg-beige ${className}`}>
        <Image src={post.cover.url} alt={post.cover.alt} fill sizes={sizes ?? "(min-width: 1024px) 33vw, 100vw"} className="object-cover" style={{ objectPosition: post.cover.focal }} />
      </div>
    );
  }
  const tones = ["from-mocha to-espresso text-cream", "from-beige to-caramel/70 text-espresso", "from-sand to-beige text-espresso", "from-caramel to-mocha text-cream"];
  const tone = tones[[...post.category].reduce((a, c) => a + c.charCodeAt(0), 0) % tones.length];
  return (
    <div aria-hidden className={`relative flex flex-col justify-end overflow-hidden bg-gradient-to-br p-6 ${tone} ${className}`}>
      <span className="absolute right-5 top-3 font-serif text-[88px] leading-none opacity-15">“</span>
      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] opacity-70">{post.category}</span>
      <span className="mt-2 line-clamp-3 font-serif text-xl leading-snug">{post.title}</span>
    </div>
  );
}

export function PostCard({ post, headingLevel = "h3" }: { post: JournalView; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="group card relative flex flex-col overflow-hidden bg-white/70 transition-shadow duration-300 hover:shadow-lift">
      <div className="relative">
        <JournalCover post={post} className="aspect-[16/9] w-full" />
        {post.cover?.type === "image" && <span className="chip absolute bottom-3 left-4 bg-cream/90">{post.category}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <H className="font-serif text-lg font-medium leading-snug text-espresso">
          <Link href={`/journal/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
        </H>
        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted">
          <span>
            <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
            <span aria-hidden className="mx-2 text-caramel">•</span>
            {post.readingMinutes} min read
          </span>
          <ArrowRight className="h-4 w-4 text-espresso transition-transform group-hover:translate-x-1" aria-hidden />
        </div>
      </div>
    </article>
  );
}

const AVAILABILITY: Record<string, string> = { available: "", coming_soon: "Coming soon", sold_out: "Sold out" };

export function ProductCard({ p, headingLevel = "h3" }: { p: ProductView; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="group card relative flex flex-col overflow-hidden bg-white/70 transition-shadow duration-300 hover:shadow-lift">
      <div className="relative">
        <MediaFrame asset={p.cover} label="Product preview" rounded="rounded-none" className="aspect-[4/3] w-full" sizes="(min-width: 1024px) 33vw, 50vw" />
        {AVAILABILITY[p.availability] && <span className="chip absolute left-4 top-4 bg-cream/95">{AVAILABILITY[p.availability]}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {p.category && <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mocha">{p.category}</span>}
        <H className="mt-1.5 font-serif text-lg font-medium leading-snug text-espresso">
          <Link href={`/shop/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link>
        </H>
        {p.tagline && <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">{p.tagline}</p>}
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-sm font-semibold text-espresso">{formatPrice(p.price, p.currency)}</span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-mocha">
            Details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}

export function SectionIntro({
  eyebrow,
  title,
  intro,
  link,
  id,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  link?: { href: string; label: string };
  id?: string;
}) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-h2">{title}</h2>
      {intro && <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/90">{intro}</p>}
      {link && (
        <Link href={link.href} className="link-arrow mt-6">
          {link.label} <span aria-hidden>↗</span>
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-caramel/60 bg-sand/60 px-6 py-14 text-center">
      <p className="font-serif text-xl text-espresso">{title}</p>
      <p className="mt-2 max-w-md text-sm text-muted">{text}</p>
    </div>
  );
}
