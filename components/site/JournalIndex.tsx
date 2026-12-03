"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { JournalView } from "@/lib/types";
import { JOURNAL_CATEGORIES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { EmptyState, JournalCover, PostCard } from "./Cards";
import { FilterBar } from "./FilterBar";

export function JournalIndex({ posts }: { posts: JournalView[] }) {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const featured = posts.find((p) => p.featured) ?? posts[0];
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (cat === "All" || p.category === cat) &&
        (!needle || p.title.toLowerCase().includes(needle) || p.excerpt.toLowerCase().includes(needle)),
    );
  }, [posts, cat, q]);
  const isDefault = cat === "All" && !q.trim();
  const list = isDefault && featured ? filtered.filter((p) => p.id !== featured.id) : filtered;

  if (!posts.length) return <EmptyState title="The first stories are being written." text="Creative notes, lessons from work, and little reminders will appear here soon." />;

  return (
    <div>
      {isDefault && featured && (
        <article className="group card relative mb-12 grid overflow-hidden bg-white/70 md:grid-cols-[1.2fr_1fr]">
          <JournalCover post={featured} className="aspect-[16/10] md:aspect-auto md:min-h-[340px]" sizes="(min-width: 768px) 55vw, 100vw" />
          <div className="flex flex-col justify-center p-7 md:p-10">
            <p className="eyebrow">Featured · {featured.category}</p>
            <h2 className="mt-3 text-[clamp(1.6rem,1.3rem+1vw,2.2rem)] leading-tight">
              <Link href={`/journal/${featured.slug}`} className="after:absolute after:inset-0">{featured.title}</Link>
            </h2>
            {featured.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{featured.excerpt}</p>}
            <p className="mt-5 text-xs text-muted">
              {formatDate(featured.published_at)} <span aria-hidden className="mx-2 text-caramel">•</span> {featured.readingMinutes} min read
            </p>
          </div>
        </article>
      )}

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <FilterBar label="Filter articles by category" options={[...JOURNAL_CATEGORIES]} value={cat} onChange={setCat} />
        <div className="relative md:w-72">
          <label htmlFor="journal-search" className="sr-only">Search articles</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input id="journal-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" className="field pl-10" />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{filtered.length} articles found</p>

      {list.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => <PostCard key={p.id} post={p} headingLevel="h2" />)}
        </div>
      ) : (
        <EmptyState title="Nothing here yet." text="Try another category or search term." />
      )}
    </div>
  );
}
