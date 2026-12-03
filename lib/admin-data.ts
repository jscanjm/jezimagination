import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { toAsset } from "./data";
import type { Asset, MediaRow } from "./types";

export type LibraryAsset = Asset & { fileName: string; size: number; uploadedAt: string; path: string };

export function toLibraryAsset(r: MediaRow): LibraryAsset {
  return { ...toAsset(r)!, fileName: r.file_name, size: r.file_size, uploadedAt: r.uploaded_at, path: r.storage_path };
}

export async function listMedia(db: SupabaseClient): Promise<LibraryAsset[]> {
  const { data, error } = await db.from("media_assets").select("*").order("uploaded_at", { ascending: false }).limit(500);
  if (error) console.error("[admin] media", error.message);
  return ((data ?? []) as MediaRow[]).map(toLibraryAsset);
}

/** Where an asset is used — deletion is blocked while this list is non-empty. */
export async function mediaUsage(db: SupabaseClient, id: string): Promise<string[]> {
  const [p, pm, j, pr, prm, s] = await Promise.all([
    db.from("projects").select("title").or(`cover_asset_id.eq.${id},video_asset_id.eq.${id},video_poster_asset_id.eq.${id}`),
    db.from("project_media").select("projects(title)").eq("asset_id", id),
    db.from("journal_posts").select("title").eq("cover_asset_id", id),
    db.from("products").select("title").eq("cover_asset_id", id),
    db.from("product_media").select("products(title)").eq("asset_id", id),
    db.from("site_settings").select("hero_asset_id, about_asset_id, og_asset_id").eq("id", 1).maybeSingle(),
  ]);
  const out: string[] = [];
  (p.data ?? []).forEach((r) => out.push(`Project: ${r.title}`));
  (pm.data ?? []).forEach((r) => out.push(`Project gallery: ${(r as unknown as { projects: { title: string } }).projects?.title}`));
  (j.data ?? []).forEach((r) => out.push(`Journal: ${r.title}`));
  (pr.data ?? []).forEach((r) => out.push(`Product: ${r.title}`));
  (prm.data ?? []).forEach((r) => out.push(`Product gallery: ${(r as unknown as { products: { title: string } }).products?.title}`));
  if (s.data?.hero_asset_id === id) out.push("Settings: hero portrait");
  if (s.data?.about_asset_id === id) out.push("Settings: about photo");
  if (s.data?.og_asset_id === id) out.push("Settings: social share image");
  return Array.from(new Set(out));
}

export async function usageCounts(db: SupabaseClient): Promise<Record<string, number>> {
  const [p, pm, j, pr, prm, s] = await Promise.all([
    db.from("projects").select("cover_asset_id, video_asset_id, video_poster_asset_id"),
    db.from("project_media").select("asset_id"),
    db.from("journal_posts").select("cover_asset_id"),
    db.from("products").select("cover_asset_id"),
    db.from("product_media").select("asset_id"),
    db.from("site_settings").select("hero_asset_id, about_asset_id, og_asset_id"),
  ]);
  const counts: Record<string, number> = {};
  const add = (id: unknown) => {
    if (typeof id === "string") counts[id] = (counts[id] ?? 0) + 1;
  };
  for (const rows of [p.data, pm.data, j.data, pr.data, prm.data, s.data]) for (const r of rows ?? []) Object.values(r).forEach(add);
  return counts;
}
