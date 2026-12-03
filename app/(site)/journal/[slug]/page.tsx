import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/site/Views";
import { getAllSlugs, getPostBySlug, getRelatedPosts, getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getAllSlugs()).posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPostBySlug((await params).slug);
  if (!p) return { title: "Not found" };
  const description = p.seo_description || p.excerpt || undefined;
  return {
    title: p.seo_title || p.title,
    description,
    alternates: { canonical: `/journal/${p.slug}` },
    openGraph: {
      type: "article",
      title: p.seo_title || p.title,
      description,
      publishedTime: p.published_at ?? undefined,
      images: p.cover ? [{ url: p.cover.url, alt: p.cover.alt }] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPostBySlug((await params).slug);
  if (!post) notFound();
  const [related, s] = await Promise.all([getRelatedPosts(post), getSettings()]);
  return <ArticleView post={post} related={related} url={`${siteUrl()}/journal/${post.slug}`} author={`${s.display_name} (${s.full_name})`} />;
}
