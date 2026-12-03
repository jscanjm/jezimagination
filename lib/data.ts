import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createPublicClient } from "./supabase/server";
import { publicAssetUrl } from "./supabase/config";
import { DEFAULT_SETTINGS, mergeContent } from "./defaults";
import { readingMinutes } from "./utils";
import type {
  Asset,
  JournalPost,
  JournalView,
  MediaRow,
  Product,
  ProductView,
  Project,
  ProjectView,
  SettingsView,
} from "./types";

export function toAsset(row: MediaRow | null | undefined): Asset | null {
  if (!row) return null;
  return {
    id: row.id,
    url: publicAssetUrl(row.storage_path),
    type: row.file_type,
    mime: row.mime_type,
    alt: row.alt_text,
    caption: row.caption,
    width: row.width,
    height: row.height,
    focal: row.focal_point || "50% 50%",
  };
}

type GalleryRow = { asset_id: string; alt_text: string; caption: string; sort_order: number; asset: MediaRow | null };
function toGallery(rows: GalleryRow[] | null | undefined) {
  return (rows ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((r) => {
      const a = toAsset(r.asset);
      return a ? { ...a, alt: r.alt_text || a.alt, itemCaption: r.caption || a.caption } : null;
    })
    .filter((x): x is Asset & { itemCaption: string } => x !== null);
}

function log(where: string, error: unknown) {
  if (error) console.error(`[data] ${where}:`, (error as { message?: string }).message ?? error);
}

// ---------------------------------------------------------------- settings
export const SETTINGS_SELECT =
  "*, hero:media_assets!site_settings_hero_asset_id_fkey(*), aboutPhoto:media_assets!site_settings_about_asset_id_fkey(*), og:media_assets!site_settings_og_asset_id_fkey(*)";

export function toSettingsView(row: Record<string, unknown> | null): SettingsView {
  if (!row) return { ...DEFAULT_SETTINGS, hero: null, aboutPhoto: null, og: null };
  const pick = (k: keyof typeof DEFAULT_SETTINGS) => {
    const v = row[k];
    return v === null || v === undefined || v === "" ? DEFAULT_SETTINGS[k] : v;
  };
  return {
    display_name: pick("display_name") as string,
    full_name: pick("full_name") as string,
    positioning: pick("positioning") as string,
    bio_short: pick("bio_short") as string,
    bio_long: (row.bio_long as string) ?? "",
    email: (row.email as string) ?? "",
    location: (row.location as string) ?? "",
    social_links: (row.social_links as SettingsView["social_links"]) ?? {},
    hero_asset_id: (row.hero_asset_id as string) ?? null,
    about_asset_id: (row.about_asset_id as string) ?? null,
    og_asset_id: (row.og_asset_id as string) ?? null,
    content: mergeContent(row.content),
    seo_title: pick("seo_title") as string,
    seo_description: pick("seo_description") as string,
    hero: toAsset(row.hero as MediaRow),
    aboutPhoto: toAsset(row.aboutPhoto as MediaRow),
    og: toAsset(row.og as MediaRow),
  };
}

export const getSettings = cache(async (): Promise<SettingsView> => {
  const db = createPublicClient();
  if (!db) return toSettingsView(null);
  const { data, error } = await db.from("site_settings").select(SETTINGS_SELECT).eq("id", 1).maybeSingle();
  log("settings", error);
  return toSettingsView(data);
});

// ---------------------------------------------------------------- projects
export const PROJECT_SELECT =
  "*, cover:media_assets!projects_cover_asset_id_fkey(*), video:media_assets!projects_video_asset_id_fkey(*), poster:media_assets!projects_video_poster_asset_id_fkey(*), project_media(asset_id, alt_text, caption, sort_order, asset:media_assets(*))";

export function toProjectView(row: Record<string, unknown>): ProjectView {
  const { cover, video, poster, project_media, ...rest } = row as Record<string, unknown>;
  return {
    ...(rest as unknown as Project),
    cover: toAsset(cover as MediaRow),
    video: toAsset(video as MediaRow),
    poster: toAsset(poster as MediaRow),
    gallery: toGallery(project_media as GalleryRow[]),
  };
}

export const getProjects = cache(async (opts: { featured?: boolean; limit?: number } = {}): Promise<ProjectView[]> => {
  const db = createPublicClient();
  if (!db) return [];
  let q = db.from("projects").select(PROJECT_SELECT).eq("status", "published").order("sort_order").order("published_at", { ascending: false });
  if (opts.featured) q = q.eq("featured", true);
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  log("projects", error);
  return (data ?? []).map(toProjectView);
});

/** Homepage: featured projects first, topped up with the latest published ones. */
export async function getSelectedProjects(limit = 4) {
  const featured = await getProjects({ featured: true, limit });
  if (featured.length >= limit) return featured;
  const all = await getProjects({ limit: limit * 2 });
  const ids = new Set(featured.map((p) => p.id));
  return [...featured, ...all.filter((p) => !ids.has(p.id))].slice(0, limit);
}

export const getProjectBySlug = cache(async (slug: string) => {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("projects").select(PROJECT_SELECT).eq("slug", slug).eq("status", "published").maybeSingle();
  log("project", error);
  return data ? toProjectView(data) : null;
});

export async function getRelatedProjects(project: ProjectView, limit = 3) {
  const all = await getProjects();
  const others = all.filter((p) => p.id !== project.id);
  const same = others.filter((p) => p.category === project.category);
  return [...same, ...others.filter((p) => p.category !== project.category)].slice(0, limit);
}

/** Marquee: only visuals that belong to published portfolio items, deduplicated. */
export async function getMarqueeItems(limit = 14) {
  const projects = await getProjects();
  const seen = new Set<string>();
  const items: { asset: Asset; href: string; title: string }[] = [];
  for (const p of projects) {
    for (const a of [p.cover, ...p.gallery]) {
      if (a && a.type === "image" && !seen.has(a.id)) {
        seen.add(a.id);
        items.push({ asset: a, href: `/work/${p.slug}`, title: p.title });
      }
    }
  }
  // Interleave so consecutive tiles come from different projects when possible.
  const byHref = new Map<string, typeof items>();
  for (const it of items) byHref.set(it.href, [...(byHref.get(it.href) ?? []), it]);
  const out: typeof items = [];
  while (out.length < Math.min(limit, items.length)) {
    for (const list of byHref.values()) {
      const next = list.shift();
      if (next) out.push(next);
    }
  }
  return out.slice(0, limit);
}

// ---------------------------------------------------------------- journal
export const POST_SELECT = "*, cover:media_assets!journal_posts_cover_asset_id_fkey(*)";

export function toPostView(row: Record<string, unknown>): JournalView {
  const { cover, ...rest } = row;
  const post = rest as unknown as JournalPost;
  return { ...post, cover: toAsset(cover as MediaRow), readingMinutes: readingMinutes(post.body) };
}

export const getPosts = cache(async (opts: { limit?: number } = {}): Promise<JournalView[]> => {
  const db = createPublicClient();
  if (!db) return [];
  let q = db.from("journal_posts").select(POST_SELECT).eq("status", "published").order("published_at", { ascending: false });
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  log("posts", error);
  return (data ?? []).map(toPostView);
});

export const getPostBySlug = cache(async (slug: string) => {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("journal_posts").select(POST_SELECT).eq("slug", slug).eq("status", "published").maybeSingle();
  log("post", error);
  return data ? toPostView(data) : null;
});

export async function getRelatedPosts(post: JournalView, limit = 3) {
  const all = await getPosts();
  const others = all.filter((p) => p.id !== post.id);
  return [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, limit);
}

// ---------------------------------------------------------------- products
export const PRODUCT_SELECT =
  "*, cover:media_assets!products_cover_asset_id_fkey(*), product_media(asset_id, alt_text, caption, sort_order, asset:media_assets(*))";

export function toProductView(row: Record<string, unknown>): ProductView {
  const { cover, product_media, ...rest } = row;
  return { ...(rest as unknown as Product), cover: toAsset(cover as MediaRow), gallery: toGallery(product_media as GalleryRow[]) };
}

export const getProducts = cache(async (opts: { limit?: number } = {}): Promise<ProductView[]> => {
  const db = createPublicClient();
  if (!db) return [];
  let q = db.from("products").select(PRODUCT_SELECT).eq("status", "published").order("sort_order").order("published_at", { ascending: false });
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  log("products", error);
  return (data ?? []).map(toProductView);
});

export const getProductBySlug = cache(async (slug: string) => {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("products").select(PRODUCT_SELECT).eq("slug", slug).eq("status", "published").maybeSingle();
  log("product", error);
  return data ? toProductView(data) : null;
});

// ---------------------------------------------------------------- sitemap
export async function getAllSlugs(db: SupabaseClient | null = createPublicClient()) {
  if (!db) return { projects: [], posts: [], products: [] };
  const [p, j, s] = await Promise.all([
    db.from("projects").select("slug, updated_at").eq("status", "published"),
    db.from("journal_posts").select("slug, updated_at").eq("status", "published"),
    db.from("products").select("slug, updated_at").eq("status", "published"),
  ]);
  return { projects: p.data ?? [], posts: j.data ?? [], products: s.data ?? [] };
}
