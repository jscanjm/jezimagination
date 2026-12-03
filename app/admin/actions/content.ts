"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdminAction } from "@/lib/auth";
import { JOURNAL_CATEGORIES, PROJECT_CATEGORIES } from "@/lib/constants";
import { slugify } from "@/lib/utils";
import type { GalleryItem } from "@/lib/types";
import { fail, handleError, json, list, revalidateSite, str, zodErrors, type ActionResult } from "./common";
import type { SupabaseClient } from "@supabase/supabase-js";

type Table = "projects" | "journal_posts" | "products";
const ADMIN_PATH: Record<Table, string> = { projects: "/admin/portfolio", journal_posts: "/admin/journal", products: "/admin/products" };

const uuid = z.string().uuid().nullable();
const seo = {
  seo_title: z.string().max(70, "Keep the SEO title under 70 characters."),
  seo_description: z.string().max(170, "Keep the SEO description under 170 characters."),
};

async function slugTaken(db: SupabaseClient, table: Table, slug: string, id: string | null) {
  let q = db.from(table).select("id").eq("slug", slug);
  if (id) q = q.neq("id", id);
  const { data } = await q.limit(1);
  return (data ?? []).length > 0;
}

function resolveStatus(intent: string, formStatus: string, allowed: string[]) {
  if (intent === "publish") return "published";
  if (intent === "draft") return "draft";
  return allowed.includes(formStatus) ? formStatus : "draft";
}

async function publishedAt(db: SupabaseClient, table: Table, id: string | null, status: string, override?: string | null) {
  if (override) return override;
  if (status !== "published") {
    if (!id) return null;
    const { data } = await db.from(table).select("published_at").eq("id", id).maybeSingle();
    return data?.published_at ?? null;
  }
  if (!id) return new Date().toISOString();
  const { data } = await db.from(table).select("published_at").eq("id", id).maybeSingle();
  return data?.published_at ?? new Date().toISOString();
}

function cleanGallery(items: GalleryItem[]) {
  return (Array.isArray(items) ? items : [])
    .filter((g) => z.string().uuid().safeParse(g.asset_id).success)
    .slice(0, 60)
    .map((g, i) => ({ asset_id: g.asset_id, alt_text: String(g.alt_text ?? "").slice(0, 300), caption: String(g.caption ?? "").slice(0, 500), sort_order: i }));
}

const STATUS_MESSAGE: Record<string, string> = {
  published: "Published — it’s live on the website.",
  draft: "Saved as draft — not visible on the website.",
  archived: "Saved — archived items are hidden from the website.",
};

// ===================================================================== projects
const projectSchema = z.object({
  title: z.string().min(1, "Title is required.").max(200),
  slug: z.string().min(1, "Slug is required.").max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes."),
  subtitle: z.string().max(200),
  category: z.enum(PROJECT_CATEGORIES, { message: "Choose a category." }),
  tags: z.array(z.string().max(40)).max(20),
  client: z.string().max(120),
  year: z.number().int().min(1990).max(2100).nullable(),
  role: z.string().max(120),
  services: z.array(z.string().max(60)).max(20),
  credits: z.string().max(1000),
  summary: z.string().max(300, "Keep the card summary under 300 characters."),
  overview: z.string().max(20000),
  challenge: z.string().max(20000),
  objectives: z.string().max(20000),
  strategy: z.string().max(20000),
  execution: z.string().max(20000),
  deliverables: z.string().max(20000),
  results: z.string().max(20000),
  cover_asset_id: uuid,
  video_url: z.union([z.literal(""), z.string().url("Enter a full video URL (https://…).").startsWith("https://", "Video links must use https://")]),
  video_asset_id: uuid,
  video_poster_asset_id: uuid,
  video_aspect: z.enum(["16:9", "9:16"]),
  featured: z.boolean(),
  sort_order: z.number().int().min(-9999).max(9999),
  ...seo,
});

export async function saveProject(_prev: ActionResult<{ id: string; status: string }>, fd: FormData): Promise<ActionResult<{ id: string; status: string }>> {
  try {
    const { supabase } = await requireAdminAction();
    const id = str(fd, "id") || null;
    const yearRaw = str(fd, "year");
    const input = {
      title: str(fd, "title"),
      slug: slugify(str(fd, "slug") || str(fd, "title")),
      subtitle: str(fd, "subtitle"),
      category: str(fd, "category"),
      tags: list(fd, "tags"),
      client: str(fd, "client"),
      year: yearRaw ? Number(yearRaw) : null,
      role: str(fd, "role"),
      services: list(fd, "services"),
      credits: str(fd, "credits"),
      summary: str(fd, "summary"),
      overview: str(fd, "overview"),
      challenge: str(fd, "challenge"),
      objectives: str(fd, "objectives"),
      strategy: str(fd, "strategy"),
      execution: str(fd, "execution"),
      deliverables: str(fd, "deliverables"),
      results: str(fd, "results"),
      cover_asset_id: str(fd, "cover_asset_id") || null,
      video_url: str(fd, "video_url"),
      video_asset_id: str(fd, "video_asset_id") || null,
      video_poster_asset_id: str(fd, "video_poster_asset_id") || null,
      video_aspect: str(fd, "video_aspect") || "16:9",
      featured: fd.get("featured") === "on",
      sort_order: Number(str(fd, "sort_order") || 0),
      seo_title: str(fd, "seo_title"),
      seo_description: str(fd, "seo_description"),
    };
    const parsed = projectSchema.safeParse(input);
    if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error.issues));
    if (await slugTaken(supabase, "projects", parsed.data.slug, id)) return fail("That URL slug is already used by another project.", { slug: "Slug already in use." });

    const status = resolveStatus(str(fd, "intent"), str(fd, "status"), ["draft", "published", "archived"]);
    const row = { ...parsed.data, status, published_at: await publishedAt(supabase, "projects", id, status) };

    const res = id
      ? await supabase.from("projects").update(row).eq("id", id).select("id").single()
      : await supabase.from("projects").insert(row).select("id").single();
    if (res.error || !res.data) return fail("Couldn’t save the project.");
    const pid = res.data.id as string;

    const gallery = cleanGallery(json<GalleryItem[]>(fd, "gallery", []));
    await supabase.from("project_media").delete().eq("project_id", pid);
    if (gallery.length) {
      const { error } = await supabase.from("project_media").insert(gallery.map((g) => ({ ...g, project_id: pid })));
      if (error) return fail("Project saved, but the gallery couldn’t be updated.");
    }
    revalidateSite();
    if (!id) redirect(`/admin/portfolio/${pid}?created=${status}`);
    return { ok: true, message: STATUS_MESSAGE[status], data: { id: pid, status } };
  } catch (e) {
    return handleError("save project", e);
  }
}

// ===================================================================== journal
const postSchema = z.object({
  title: z.string().min(1, "Title is required.").max(200),
  slug: z.string().min(1, "Slug is required.").max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes."),
  category: z.enum(JOURNAL_CATEGORIES, { message: "Choose a category." }),
  excerpt: z.string().max(400, "Keep the excerpt under 400 characters."),
  body: z.string().max(100000),
  cover_asset_id: uuid,
  featured: z.boolean(),
  published_at: z.string().nullable(),
  ...seo,
});

export async function savePost(_prev: ActionResult<{ id: string; status: string }>, fd: FormData): Promise<ActionResult<{ id: string; status: string }>> {
  try {
    const { supabase } = await requireAdminAction();
    const id = str(fd, "id") || null;
    const dateRaw = str(fd, "published_at");
    const date = dateRaw && !Number.isNaN(Date.parse(dateRaw)) ? new Date(dateRaw).toISOString() : null;
    const parsed = postSchema.safeParse({
      title: str(fd, "title"),
      slug: slugify(str(fd, "slug") || str(fd, "title")),
      category: str(fd, "category"),
      excerpt: str(fd, "excerpt"),
      body: String(fd.get("body") ?? ""),
      cover_asset_id: str(fd, "cover_asset_id") || null,
      featured: fd.get("featured") === "on",
      published_at: date,
      seo_title: str(fd, "seo_title"),
      seo_description: str(fd, "seo_description"),
    });
    if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error.issues));
    if (await slugTaken(supabase, "journal_posts", parsed.data.slug, id)) return fail("That URL slug is already used by another article.", { slug: "Slug already in use." });
    const status = resolveStatus(str(fd, "intent"), str(fd, "status"), ["draft", "published"]);
    const row = { ...parsed.data, status, published_at: await publishedAt(supabase, "journal_posts", id, status, parsed.data.published_at) };
    if (row.featured) await supabase.from("journal_posts").update({ featured: false }).neq("id", id ?? "00000000-0000-0000-0000-000000000000");
    const res = id
      ? await supabase.from("journal_posts").update(row).eq("id", id).select("id").single()
      : await supabase.from("journal_posts").insert(row).select("id").single();
    if (res.error || !res.data) return fail("Couldn’t save the article.");
    revalidateSite();
    if (!id) redirect(`/admin/journal/${res.data.id}?created=${status}`);
    const note = status === "published" && row.published_at && new Date(row.published_at) > new Date() ? "Scheduled — it will appear on the publish date." : STATUS_MESSAGE[status];
    return { ok: true, message: note, data: { id: res.data.id, status } };
  } catch (e) {
    return handleError("save post", e);
  }
}

// ===================================================================== products
const productSchema = z.object({
  title: z.string().min(1, "Title is required.").max(200),
  slug: z.string().min(1, "Slug is required.").max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes."),
  tagline: z.string().max(200),
  category: z.string().max(60),
  description: z.string().max(20000),
  price: z.number().min(0, "Price can’t be negative.").max(1_000_000_000).nullable(),
  currency: z.enum(["IDR", "USD"]),
  included_items: z.array(z.string().max(200)).max(40),
  benefits: z.array(z.string().max(200)).max(40),
  lynk_url: z.union([z.literal(""), z.string().url("Enter the full Lynk URL.").startsWith("https://", "The Lynk link must start with https://")]),
  cover_asset_id: uuid,
  availability: z.enum(["available", "coming_soon", "sold_out"]),
  sort_order: z.number().int().min(-9999).max(9999),
  ...seo,
});

export async function saveProduct(_prev: ActionResult<{ id: string; status: string }>, fd: FormData): Promise<ActionResult<{ id: string; status: string }>> {
  try {
    const { supabase } = await requireAdminAction();
    const id = str(fd, "id") || null;
    const priceRaw = str(fd, "price").replace(/[^\d.]/g, "");
    const lines = (k: string) => String(fd.get(k) ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
    const parsed = productSchema.safeParse({
      title: str(fd, "title"),
      slug: slugify(str(fd, "slug") || str(fd, "title")),
      tagline: str(fd, "tagline"),
      category: str(fd, "category"),
      description: str(fd, "description"),
      price: priceRaw ? Number(priceRaw) : null,
      currency: str(fd, "currency") || "IDR",
      included_items: lines("included_items"),
      benefits: lines("benefits"),
      lynk_url: str(fd, "lynk_url"),
      cover_asset_id: str(fd, "cover_asset_id") || null,
      availability: str(fd, "availability") || "available",
      sort_order: Number(str(fd, "sort_order") || 0),
      seo_title: str(fd, "seo_title"),
      seo_description: str(fd, "seo_description"),
    });
    if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error.issues));
    const status = resolveStatus(str(fd, "intent"), str(fd, "status"), ["draft", "published", "archived"]);
    if (status === "published" && parsed.data.availability === "available" && !parsed.data.lynk_url)
      return fail("Add the Lynk purchase link before publishing an available product.", { lynk_url: "Required to publish." });
    if (await slugTaken(supabase, "products", parsed.data.slug, id)) return fail("That URL slug is already used by another product.", { slug: "Slug already in use." });
    const row = { ...parsed.data, status, published_at: await publishedAt(supabase, "products", id, status) };
    const res = id
      ? await supabase.from("products").update(row).eq("id", id).select("id").single()
      : await supabase.from("products").insert(row).select("id").single();
    if (res.error || !res.data) return fail("Couldn’t save the product.");
    const pid = res.data.id as string;
    const gallery = cleanGallery(json<GalleryItem[]>(fd, "gallery", []));
    await supabase.from("product_media").delete().eq("product_id", pid);
    if (gallery.length) await supabase.from("product_media").insert(gallery.map((g) => ({ ...g, product_id: pid })));
    revalidateSite();
    if (!id) redirect(`/admin/products/${pid}?created=${status}`);
    return { ok: true, message: STATUS_MESSAGE[status], data: { id: pid, status } };
  } catch (e) {
    return handleError("save product", e);
  }
}

// ===================================================================== shared row actions
const STATUSES: Record<Table, string[]> = {
  projects: ["draft", "published", "archived"],
  journal_posts: ["draft", "published"],
  products: ["draft", "published", "archived"],
};

export async function setStatus(table: Table, id: string, status: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    if (!STATUSES[table]?.includes(status) || !z.string().uuid().safeParse(id).success) return fail("Invalid request.");
    if (table === "products" && status === "published") {
      const { data } = await supabase.from("products").select("lynk_url, availability").eq("id", id).single();
      if (data?.availability === "available" && !data.lynk_url) return fail("Add the Lynk purchase link before publishing.");
    }
    const patch: Record<string, unknown> = { status };
    if (status === "published") {
      const { data } = await supabase.from(table).select("published_at").eq("id", id).single();
      if (!data?.published_at) patch.published_at = new Date().toISOString();
    }
    const { error } = await supabase.from(table).update(patch).eq("id", id);
    if (error) return fail("Couldn’t update the status.");
    revalidateSite();
    return { ok: true, message: STATUS_MESSAGE[status] };
  } catch (e) {
    return handleError("set status", e);
  }
}

export async function toggleFeatured(table: "projects" | "journal_posts", id: string, featured: boolean): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    if (!z.string().uuid().safeParse(id).success) return fail("Invalid request.");
    if (table === "journal_posts" && featured) await supabase.from("journal_posts").update({ featured: false }).neq("id", id);
    const { error } = await supabase.from(table).update({ featured }).eq("id", id);
    if (error) return fail("Couldn’t update.");
    revalidateSite();
    return { ok: true, message: featured ? "Marked as featured." : "Removed from featured." };
  } catch (e) {
    return handleError("toggle featured", e);
  }
}

/** Permanent delete. Media files stay in the library (they may be reused). */
export async function deleteItem(table: Table, id: string, confirmTitle: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    if (!z.string().uuid().safeParse(id).success) return fail("Invalid request.");
    const { data } = await supabase.from(table).select("title").eq("id", id).single();
    if (!data) return fail("Item not found.");
    if (data.title.trim() !== confirmTitle.trim()) return fail("The title you typed doesn’t match.");
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return fail("Couldn’t delete.");
    revalidateSite();
    return { ok: true, message: "Deleted permanently." };
  } catch (e) {
    return handleError("delete", e);
  }
}

export async function deleteAndReturn(table: Table, id: string, confirmTitle: string): Promise<ActionResult> {
  const res = await deleteItem(table, id, confirmTitle);
  if (res.ok) redirect(`${ADMIN_PATH[table]}?deleted=1`);
  return res;
}
