import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { MediaFrame } from "@/components/MediaFrame";
import { Markdown } from "./Markdown";
import { VideoPlayer } from "./VideoPlayer";
import { JournalCover, PostCard, ProductCard, ProjectCard } from "./Cards";
import { ShareLinks } from "./ShareLinks";
import type { JournalView, ProductView, ProjectView } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/utils";

function Gallery({ items, label }: { items: ProjectView["gallery"]; label: string }) {
  if (!items.length) return null;
  return (
    <section aria-label={label} className="mt-16">
      <h2 className="text-h3">Gallery</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {items.map((g, i) => (
          <figure key={g.id + i} className={items.length % 2 === 1 && i === 0 ? "sm:col-span-2" : ""}>
            <MediaFrame asset={g} label="Gallery image" className={items.length % 2 === 1 && i === 0 ? "aspect-[16/9]" : "aspect-[4/3]"} sizes="(min-width: 640px) 50vw, 100vw" />
            {g.itemCaption && <figcaption className="mt-2 text-sm text-muted">{g.itemCaption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

const CASE_SECTIONS: { key: keyof ProjectView; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "challenge", label: "The Challenge" },
  { key: "objectives", label: "Objectives" },
  { key: "strategy", label: "Strategy" },
  { key: "execution", label: "Process & Execution" },
  { key: "deliverables", label: "Deliverables" },
  { key: "results", label: "Results" },
];

export function CaseStudy({ p, related = [] }: { p: ProjectView; related?: ProjectView[] }) {
  const meta = [
    { k: "Client", v: p.client },
    { k: "Year", v: p.year ? String(p.year) : "" },
    { k: "Role", v: p.role },
    { k: "Services", v: p.services.join(", ") },
  ].filter((m) => m.v);
  const sections = CASE_SECTIONS.filter((s) => String(p[s.key] ?? "").trim());
  const hasVideo = p.video || p.video_url;

  return (
    <article>
      <header className="container-x pt-8 md:pt-12">
        <Link href="/work" className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted hover:text-espresso">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All work
        </Link>
        <div className="mt-4 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <span className="chip">{p.category}</span>
            <h1 className="mt-4 text-[clamp(2.2rem,1.5rem+2.4vw,3.5rem)] leading-[1.06]">{p.title}</h1>
            {p.subtitle && <p className="mt-4 max-w-xl font-serif text-xl text-mocha">{p.subtitle}</p>}
          </div>
          {meta.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 text-sm">
              {meta.map((m) => (
                <div key={m.k}>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mocha">{m.k}</dt>
                  <dd className="mt-1 text-espresso">{m.v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <MediaFrame asset={p.cover} label="Project cover" priority className="mt-10 aspect-[16/9] w-full shadow-soft" sizes="(min-width: 1280px) 1150px, 100vw" />
      </header>

      <div className="container-x">
        <div className="mx-auto max-w-3xl">
          {sections.map((s) => (
            <section key={s.key} className="mt-14">
              <h2 className="flex items-baseline gap-4 text-h3">
                <span aria-hidden className="h-px w-8 translate-y-[-6px] bg-caramel" />
                {s.label}
              </h2>
              <Markdown className="prose-jezka mt-4">{String(p[s.key])}</Markdown>
            </section>
          ))}
          {p.tags.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-2" aria-label="Tags">
              {p.tags.map((t) => <li key={t} className="chip">{t}</li>)}
            </ul>
          )}
          {p.credits && (
            <p className="mt-8 border-t border-line pt-5 text-sm text-muted">
              <span className="font-semibold text-espresso">Credits — </span>
              {p.credits}
            </p>
          )}
        </div>

        {hasVideo && (
          <section aria-label="Video" className="mt-16">
            <VideoPlayer url={p.video_url} file={p.video} poster={p.poster} aspect={p.video_aspect} title={`${p.title} video`} />
          </section>
        )}
        <Gallery items={p.gallery} label="Project gallery" />
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-work" className="container-x section-y">
          <h2 id="related-work" className="text-h2">More work</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => <ProjectCard key={r.id} p={r} />)}
          </div>
        </section>
      )}
      {!related.length && <div className="pb-20" />}
    </article>
  );
}

export function ArticleView({ post, related = [], url, author }: { post: JournalView; related?: JournalView[]; url: string; author: string }) {
  return (
    <article>
      <header className="container-x pt-8 md:pt-12">
        <div className="mx-auto max-w-3xl">
          <Link href="/journal" className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted hover:text-espresso">
            <ArrowLeft className="h-4 w-4" aria-hidden /> The Journal
          </Link>
          <p className="eyebrow mt-4">{post.category}</p>
          <h1 className="mt-3 text-[clamp(2.2rem,1.5rem+2.4vw,3.4rem)] leading-[1.08]">{post.title}</h1>
          {post.excerpt && <p className="mt-4 font-serif text-xl leading-relaxed text-mocha">{post.excerpt}</p>}
          <p className="mt-6 text-sm text-muted">
            By <span className="text-espresso">{author}</span>
            <span aria-hidden className="mx-2 text-caramel">•</span>
            <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
            <span aria-hidden className="mx-2 text-caramel">•</span>
            {post.readingMinutes} min read
          </p>
        </div>
        <JournalCover post={post} className="mx-auto mt-10 aspect-[16/8] max-w-5xl rounded-card" sizes="(min-width: 1024px) 1024px, 100vw" />
      </header>
      <div className="container-x">
        <Markdown className="prose-jezka mx-auto mt-12 max-w-[68ch]">{post.body}</Markdown>
        <div className="mx-auto mt-12 max-w-[68ch] border-t border-line pt-6">
          <ShareLinks url={url} title={post.title} />
        </div>
      </div>
      {related.length > 0 && (
        <section aria-labelledby="related-posts" className="container-x section-y">
          <h2 id="related-posts" className="text-h2">Keep reading</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => <PostCard key={r.id} post={r} />)}
          </div>
        </section>
      )}
      {!related.length && <div className="pb-20" />}
    </article>
  );
}

export function ProductDetail({ p, related = [] }: { p: ProductView; related?: ProductView[] }) {
  const buyable = p.availability === "available" && p.lynk_url;
  return (
    <article>
      <div className="container-x pt-8 md:pt-12">
        <Link href="/shop" className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted hover:text-espresso">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Shop
        </Link>
        <div className="mt-4 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div>
            <MediaFrame asset={p.cover} label="Product preview" priority className="aspect-[4/3] w-full shadow-soft" sizes="(min-width: 1024px) 640px, 100vw" />
            {p.gallery.length > 0 && (
              <ul className="mt-4 grid grid-cols-3 gap-3" aria-label="Product previews">
                {p.gallery.map((g, i) => (
                  <li key={g.id + i}>
                    <MediaFrame asset={g} label="Preview" className="aspect-square" rounded="rounded-xl" sizes="200px" />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            {p.category && <p className="eyebrow">{p.category}</p>}
            <h1 className="mt-3 text-[clamp(2rem,1.5rem+1.8vw,3rem)] leading-[1.08]">{p.title}</h1>
            {p.tagline && <p className="mt-3 font-serif text-lg text-mocha">{p.tagline}</p>}
            <p className="mt-6 text-2xl font-semibold text-espresso">{formatPrice(p.price, p.currency)}</p>
            <div className="mt-6">
              {buyable ? (
                <a href={p.lynk_url} target="_blank" rel="noopener noreferrer" className="btn-primary w-full sm:w-auto">
                  Buy on Lynk <ArrowUpRight className="h-4 w-4" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <span className="btn cursor-default border border-line bg-beige/60 text-muted">
                  {p.availability === "sold_out" ? "Sold out" : "Coming soon"}
                </span>
              )}
            </div>
            {p.description && <Markdown className="prose-jezka mt-8 prose-p:text-base">{p.description}</Markdown>}
            {p.included_items.length > 0 && (
              <section className="mt-8">
                <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] text-mocha">What’s included</h2>
                <ul className="mt-3 space-y-2">
                  {p.included_items.map((i) => (
                    <li key={i} className="flex gap-3 text-sm text-ink"><Check className="mt-0.5 h-4 w-4 shrink-0 text-caramel" aria-hidden />{i}</li>
                  ))}
                </ul>
              </section>
            )}
            {p.benefits.length > 0 && (
              <section className="mt-8">
                <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] text-mocha">Why you’ll love it</h2>
                <ul className="mt-3 space-y-2">
                  {p.benefits.map((i) => (
                    <li key={i} className="flex gap-3 text-sm text-ink"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-caramel" />{i}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section aria-labelledby="related-products" className="container-x section-y">
          <h2 id="related-products" className="text-h2">You might also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
            {related.map((r) => <ProductCard key={r.id} p={r} />)}
          </div>
        </section>
      )}
      {!related.length && <div className="pb-20" />}
    </article>
  );
}
