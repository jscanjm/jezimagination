import type { MetadataRoute } from "next";
import { getAllSlugs } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const { projects, posts, products } = await getAllSlugs();
  const fixed = ["", "/about", "/work", "/journal", "/shop", "/contact"].map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const }));
  return [
    ...fixed,
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}`, lastModified: p.updated_at })),
    ...posts.map((p) => ({ url: `${base}/journal/${p.slug}`, lastModified: p.updated_at })),
    ...products.map((p) => ({ url: `${base}/shop/${p.slug}`, lastModified: p.updated_at })),
  ];
}
