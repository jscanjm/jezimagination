import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin", template: "%s — Jezka Admin" }, robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user, supabase } = await requireAdminPage();
  const { count } = await supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "unread");
  return (
    <AdminShell email={user.email ?? ""} unread={count ?? 0}>
      {children}
    </AdminShell>
  );
}
