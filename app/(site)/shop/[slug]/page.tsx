import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/site/Views";
import { getAllSlugs, getProductBySlug, getProducts } from "@/lib/data";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getAllSlugs()).products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return { title: "Not found" };
  const description = p.seo_description || p.tagline || undefined;
  return {
    title: p.seo_title || p.title,
    description,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title: p.seo_title || p.title, description, images: p.cover ? [{ url: p.cover.url, alt: p.cover.alt }] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const related = (await getProducts()).filter((x) => x.id !== p.id).slice(0, 3);
  return <ProductDetail p={p} related={related} />;
}
