"use server";

import { randomUUID } from "crypto";
import { requireAdminAction } from "@/lib/auth";
import { listMedia, mediaUsage, toLibraryAsset, type LibraryAsset } from "@/lib/admin-data";
import { EXT_BY_MIME, IMAGE_MIME, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, VIDEO_MIME } from "@/lib/constants";
import type { MediaRow } from "@/lib/types";
import { fail, handleError, revalidateSite, type ActionResult } from "./common";

const PATH_RE = /^(images|videos)\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/;

function cleanName(name: string) {
  return name.replace(/[^\w.\- ]+/g, "").replace(/\s+/g, " ").trim().slice(0, 120) || "file";
}

export async function getMediaLibrary(): Promise<ActionResult<LibraryAsset[]>> {
  try {
    const { supabase } = await requireAdminAction();
    return { ok: true, message: "", data: await listMedia(supabase) };
  } catch (e) {
    return handleError("media list", e);
  }
}

/** Step 1: validate the declared file and hand back a one-time signed upload URL. */
export async function createUpload(input: { fileName: string; mime: string; size: number }): Promise<ActionResult<{ signedUrl: string; path: string; apiKey: string }>> {
  try {
    const { supabase } = await requireAdminAction();
    const isImage = IMAGE_MIME.includes(input.mime);
    const isVideo = VIDEO_MIME.includes(input.mime);
    if (!isImage && !isVideo) return fail("Unsupported file type. Use JPG, PNG, WebP, AVIF, GIF, MP4, WebM or MOV.");
    const max = isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
    if (!(input.size > 0) || input.size > max) return fail(`File is too large. Max ${max / 1024 / 1024} MB for ${isImage ? "images" : "videos"}.`);
    const now = new Date();
    const path = `${isImage ? "images" : "videos"}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${EXT_BY_MIME[input.mime]}`;
    const { data, error } = await supabase.storage.from("media").createSignedUploadUrl(path);
    if (error || !data) return fail("Couldn’t start the upload. Please try again.");
    return { ok: true, message: "", data: { signedUrl: data.signedUrl, path, apiKey: process.env.SUPABASE_ANON_KEY! } };
  } catch (e) {
    return handleError("create upload", e);
  }
}

/** Step 2: verify what actually landed in storage, then record it (or replace an existing asset in place). */
export async function registerUpload(input: {
  path: string;
  fileName: string;
  width?: number | null;
  height?: number | null;
  replaceId?: string;
}): Promise<ActionResult<LibraryAsset>> {
  try {
    const { supabase } = await requireAdminAction();
    if (!PATH_RE.test(input.path)) return fail("Invalid upload path.");
    const dir = input.path.slice(0, input.path.lastIndexOf("/"));
    const name = input.path.slice(input.path.lastIndexOf("/") + 1);
    const { data: objects } = await supabase.storage.from("media").list(dir, { search: name, limit: 1 });
    const obj = objects?.find((o) => o.name === name);
    const meta = (obj?.metadata ?? {}) as { size?: number; mimetype?: string };
    const mime = meta.mimetype ?? "";
    const size = Number(meta.size ?? 0);
    const isImage = IMAGE_MIME.includes(mime);
    const isVideo = VIDEO_MIME.includes(mime);
    const max = isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
    if (!obj || (!isImage && !isVideo) || size <= 0 || size > max || (isImage && !input.path.startsWith("images/")) || (isVideo && !input.path.startsWith("videos/"))) {
      await supabase.storage.from("media").remove([input.path]);
      return fail("The uploaded file was rejected (type or size not allowed).");
    }
    const row = {
      storage_path: input.path,
      file_name: cleanName(input.fileName),
      file_type: isImage ? "image" : "video",
      mime_type: mime,
      file_size: size,
      width: input.width && input.width > 0 ? Math.round(input.width) : null,
      height: input.height && input.height > 0 ? Math.round(input.height) : null,
    };

    if (input.replaceId) {
      const { data: old } = await supabase.from("media_assets").select("storage_path").eq("id", input.replaceId).single();
      const { data, error } = await supabase.from("media_assets").update(row).eq("id", input.replaceId).select("*").single();
      if (error || !data) {
        await supabase.storage.from("media").remove([input.path]);
        return fail("Couldn’t replace the file.");
      }
      if (old?.storage_path) await supabase.storage.from("media").remove([old.storage_path]);
      revalidateSite();
      return { ok: true, message: "File replaced.", data: toLibraryAsset(data as MediaRow) };
    }

    const { data, error } = await supabase.from("media_assets").insert(row).select("*").single();
    if (error || !data) {
      await supabase.storage.from("media").remove([input.path]);
      return fail("Couldn’t save the file details.");
    }
    return { ok: true, message: "Uploaded.", data: toLibraryAsset(data as MediaRow) };
  } catch (e) {
    return handleError("register upload", e);
  }
}

export async function updateMediaDetails(input: { id: string; alt_text: string; caption: string; focal_point: string }): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const focal = /^\d{1,3}% \d{1,3}%$/.test(input.focal_point) ? input.focal_point : "50% 50%";
    const { error } = await supabase
      .from("media_assets")
      .update({ alt_text: input.alt_text.trim().slice(0, 300), caption: input.caption.trim().slice(0, 500), focal_point: focal })
      .eq("id", input.id);
    if (error) return fail("Couldn’t save the details.");
    revalidateSite();
    return { ok: true, message: "Details saved." };
  } catch (e) {
    return handleError("media details", e);
  }
}

export async function deleteMedia(id: string): Promise<ActionResult<{ usage: string[] }>> {
  try {
    const { supabase } = await requireAdminAction();
    const usage = await mediaUsage(supabase, id);
    if (usage.length) return { ok: false, message: "This file is still in use. Remove it from these places first.", data: { usage } };
    const { data: row } = await supabase.from("media_assets").select("storage_path").eq("id", id).single();
    if (!row) return fail("File not found.");
    const { error: se } = await supabase.storage.from("media").remove([row.storage_path]);
    if (se) return fail("Couldn’t delete the file from storage.");
    await supabase.from("media_assets").delete().eq("id", id);
    return { ok: true, message: "File deleted permanently." };
  } catch (e) {
    return handleError("media delete", e);
  }
}
