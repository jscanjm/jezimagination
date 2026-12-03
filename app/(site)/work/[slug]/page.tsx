import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/site/Views";
import { getAllSlugs, getProjectBySlug, getRelatedProjects } from "@/lib/data";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getAllSlugs()).projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProjectBySlug((await params).slug);
  if (!p) return { title: "Not found" };
  const description = p.seo_description || p.summary || p.subtitle || undefined;
  return {
    title: p.seo_title || p.title,
    description,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: p.seo_title || p.title, description, images: p.cover ? [{ url: p.cover.url, alt: p.cover.alt }] : undefined },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProjectBySlug((await params).slug);
  if (!p) notFound();
  const related = await getRelatedProjects(p);
  return <CaseStudy p={p} related={related} />;
}
