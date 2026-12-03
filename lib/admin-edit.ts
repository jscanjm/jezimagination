import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { toLibraryAsset } from "./admin-data";
import type { MediaRow } from "./types";

type GalleryJoin = { alt_text: string; caption: string; sort_order: number; asset: MediaRow | null }[];
const lib = (r: unknown) => (r ? toLibraryAsset(r as MediaRow) : null);
const gallery = (rows: GalleryJoin | undefined) =>
  (rows ?? [])
    .sort((a, b) => a.sort_order - b.sort_order)
    .filter((g) => g.asset)
    .map((g) => ({ asset: toLibraryAsset(g.asset!), alt_text: g.alt_text, caption: g.caption }));

export async function loadProject(db: SupabaseClient, id: string) {
  const { data } = await db
    .from("projects")
    .select("*, cover:media_assets!projects_cover_asset_id_fkey(*), video:media_assets!projects_video_asset_id_fkey(*), poster:media_assets!projects_video_poster_asset_id_fkey(*), project_media(alt_text, caption, sort_order, asset:media_assets(*))")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const { cover, video, poster, project_media, ...rest } = data;
  return { ...rest, cover: lib(cover), video: lib(video), poster: lib(poster), gallery: gallery(project_media) };
}

export async function loadPost(db: SupabaseClient, id: string) {
  const { data } = await db.from("journal_posts").select("*, cover:media_assets!journal_posts_cover_asset_id_fkey(*)").eq("id", id).maybeSingle();
  if (!data) return null;
  const { cover, ...rest } = data;
  return { ...rest, cover: lib(cover) };
}

export async function loadProduct(db: SupabaseClient, id: string) {
  const { data } = await db
    .from("products")
    .select("*, cover:media_assets!products_cover_asset_id_fkey(*), product_media(alt_text, caption, sort_order, asset:media_assets(*))")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const { cover, product_media, ...rest } = data;
  return { ...rest, cover: lib(cover), gallery: gallery(product_media) };
}
