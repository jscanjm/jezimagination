import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "./supabase/server";
import { supabaseConfig } from "./supabase/config";

export class UnauthorizedError extends Error {}

/** Returns the signed-in admin or null. Uses getUser() (verified with Supabase), never the raw cookie. */
export async function getAdmin() {
  if (!supabaseConfig()) return null;
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("admins").select("role").eq("user_id", user.id).maybeSingle();
  if (!data || data.role !== "admin") return null;
  return { user, supabase };
}

/** For admin pages: redirect to login if not an admin. */
export async function requireAdminPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** For server actions: throw if not an admin. Every CRUD action calls this first. */
export async function requireAdminAction() {
  const admin = await getAdmin();
  if (!admin) throw new UnauthorizedError("Your session has expired. Please sign in again.");
  return admin;
}
