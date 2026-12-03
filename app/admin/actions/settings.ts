"use server";

import { z } from "zod";
import { requireAdminAction } from "@/lib/auth";
import { mergeContent } from "@/lib/defaults";
import { fail, handleError, json, revalidateSite, str, zodErrors, type ActionResult } from "./common";

const url = z.union([z.literal(""), z.string().url("Enter a full URL (https://…).").startsWith("https://", "Links must start with https://")]);
const uuid = z.string().uuid().nullable();

const schema = z.object({
  display_name: z.string().min(1, "Required.").max(40),
  full_name: z.string().min(1, "Required.").max(80),
  positioning: z.string().min(1, "Required.").max(120),
  bio_short: z.string().max(300),
  bio_long: z.string().max(20000),
  email: z.union([z.literal(""), z.string().email("Enter a valid email.")]),
  location: z.string().max(120),
  social_links: z.object({ instagram: url, tiktok: url, linkedin: url, youtube: url }),
  hero_asset_id: uuid,
  about_asset_id: uuid,
  og_asset_id: uuid,
  seo_title: z.string().max(70, "Keep under 70 characters."),
  seo_description: z.string().max(170, "Keep under 170 characters."),
});

export async function saveSettings(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = schema.safeParse({
      display_name: str(fd, "display_name"),
      full_name: str(fd, "full_name"),
      positioning: str(fd, "positioning"),
      bio_short: str(fd, "bio_short"),
      bio_long: str(fd, "bio_long"),
      email: str(fd, "email"),
      location: str(fd, "location"),
      social_links: { instagram: str(fd, "instagram"), tiktok: str(fd, "tiktok"), linkedin: str(fd, "linkedin"), youtube: str(fd, "youtube") },
      hero_asset_id: str(fd, "hero_asset_id") || null,
      about_asset_id: str(fd, "about_asset_id") || null,
      og_asset_id: str(fd, "og_asset_id") || null,
      seo_title: str(fd, "seo_title"),
      seo_description: str(fd, "seo_description"),
    });
    if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error.issues));
    const raw = json<unknown>(fd, "content", {});
    if (JSON.stringify(raw).length > 200_000) return fail("Homepage content is too long.");
    const content = mergeContent(raw); // keeps the known shape only
    const social = Object.fromEntries(Object.entries(parsed.data.social_links).filter(([, v]) => v));
    const { error } = await supabase.from("site_settings").upsert({ id: 1, ...parsed.data, social_links: social, content });
    if (error) return fail("Couldn’t save settings.");
    revalidateSite();
    return { ok: true, message: "Settings saved — the website is updated." };
  } catch (e) {
    return handleError("settings", e);
  }
}
