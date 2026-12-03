import "server-only";
import { createHash } from "crypto";
import { headers } from "next/headers";
import { createServiceClient } from "./supabase/server";

const memory = new Map<string, { start: number; hits: number }>();

export async function clientFingerprint() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

/**
 * Returns true if the request is allowed. Uses a Postgres counter (shared across
 * serverless instances) when the service key is configured, else an in-memory fallback.
 */
export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const svc = createServiceClient();
  if (svc) {
    const { data, error } = await svc.rpc("hit_rate_limit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
    if (!error) return data === true;
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || now - entry.start > windowSeconds * 1000) {
    memory.set(key, { start: now, hits: 1 });
    return true;
  }
  entry.hits += 1;
  return entry.hits <= max;
}
