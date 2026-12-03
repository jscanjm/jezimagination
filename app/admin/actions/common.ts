import "server-only";
import { revalidatePath } from "next/cache";
import { UnauthorizedError } from "@/lib/auth";

export type ActionResult<T = undefined> = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  data?: T;
};

/** Public pages are ISR-cached; any content change refreshes the whole site cache. */
export function revalidateSite() {
  revalidatePath("/", "layout");
}

export function fail(message: string, errors?: Record<string, string>): ActionResult<never> {
  return { ok: false, message, errors };
}

export function handleError(where: string, e: unknown): ActionResult<never> {
  if (e instanceof UnauthorizedError) return fail(e.message);
  // next/navigation redirect() throws a special error that must propagate
  if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw e;
  console.error(`[admin] ${where}:`, e);
  return fail("Something went wrong. Please try again.");
}

export function zodErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const i of issues) errors[String(i.path.join("."))] ??= i.message;
  return errors;
}

export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const list = (fd: FormData, k: string) =>
  str(fd, k)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
export function json<T>(fd: FormData, k: string, fallback: T): T {
  try {
    const v = fd.get(k);
    return v ? (JSON.parse(String(v)) as T) : fallback;
  } catch {
    return fallback;
  }
}
