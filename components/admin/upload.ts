"use client";

import { createUpload, registerUpload } from "@/app/admin/actions/media";
import { IMAGE_MIME, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, VIDEO_MIME } from "@/lib/constants";
import type { LibraryAsset } from "@/lib/admin-data";

export const ACCEPT = [...IMAGE_MIME, ...VIDEO_MIME].join(",");

export function precheck(file: File): string | null {
  const isImage = IMAGE_MIME.includes(file.type);
  const isVideo = VIDEO_MIME.includes(file.type);
  if (!isImage && !isVideo) return `${file.name}: unsupported type.`;
  if (file.size > (isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES)) return `${file.name}: too large (max ${isImage ? 10 : 100} MB).`;
  return null;
}

function imageSize(file: File): Promise<{ width: number; height: number } | null> {
  if (!file.type.startsWith("image/")) return Promise.resolve(null);
  return new Promise((res) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { res({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { res(null); URL.revokeObjectURL(url); };
    img.src = url;
  });
}

/** Uploads straight to storage via a one-time signed URL (with progress), then registers it server-side. */
export async function uploadFile(file: File, onProgress: (pct: number) => void, replaceId?: string): Promise<LibraryAsset> {
  const pre = precheck(file);
  if (pre) throw new Error(pre);
  const start = await createUpload({ fileName: file.name, mime: file.type, size: file.size });
  if (!start.ok || !start.data) throw new Error(start.message);
  const dims = await imageSize(file);

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", start.data!.signedUrl);
    xhr.setRequestHeader("apikey", start.data!.apiKey);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status}).`)));
    xhr.onerror = () => reject(new Error("Network error during upload. Check your connection and retry."));
    const body = new FormData();
    body.append("cacheControl", "31536000");
    body.append("", file);
    xhr.send(body);
  });

  const reg = await registerUpload({ path: start.data.path, fileName: file.name, width: dims?.width, height: dims?.height, replaceId });
  if (!reg.ok || !reg.data) throw new Error(reg.message);
  onProgress(100);
  return reg.data;
}
