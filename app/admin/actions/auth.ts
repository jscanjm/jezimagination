"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSessionClient } from "@/lib/supabase/server";
import { supabaseConfig } from "@/lib/supabase/config";
import { clientFingerprint, rateLimit } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/utils";
import type { ActionResult } from "./common";

const GENERIC = "Email or password is incorrect.";

export async function login(_prev: ActionResult & { email?: string }, fd: FormData): Promise<ActionResult & { email?: string }> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const errors: Record<string, string> = {};
  if (!z.string().email().safeParse(email).success) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Enter your password.";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors, email };
  if (!supabaseConfig()) return { ok: false, message: "Authentication is not configured on the server yet.", email };

  const fp = await clientFingerprint();
  const allowed = (await rateLimit(`login-ip:${fp}`, 10, 15 * 60)) && (await rateLimit(`login-email:${email}`, 5, 15 * 60));
  if (!allowed) return { ok: false, message: "Too many sign-in attempts. Please wait 15 minutes and try again.", email };

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { ok: false, message: GENERIC, email };

  const { data: admin } = await supabase.from("admins").select("role").eq("user_id", data.user.id).maybeSingle();
  if (!admin || admin.role !== "admin") {
    await supabase.auth.signOut();
    return { ok: false, message: GENERIC, email };
  }
  redirect("/admin");
}

export async function logout() {
  if (supabaseConfig()) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function requestPasswordReset(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!z.string().email().safeParse(email).success) return { ok: false, message: "Enter a valid email address.", errors: { email: "Enter a valid email address." } };
  const done: ActionResult = { ok: true, message: "If that email belongs to an admin account, a reset link is on its way." };
  if (!supabaseConfig()) return done;
  const fp = await clientFingerprint();
  if (!(await rateLimit(`reset:${fp}`, 3, 60 * 60))) return done; // never reveal anything
  const supabase = await createSessionClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?next=/admin/reset-password` });
  return done;
}

export async function updatePassword(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 10) return { ok: false, message: "Use at least 10 characters.", errors: { password: "Use at least 10 characters." } };
  if (password !== confirm) return { ok: false, message: "Passwords don’t match.", errors: { confirm: "Passwords don’t match." } };
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "This reset link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, message: "Couldn’t update the password. Try a different one." };
  redirect("/admin");
}
