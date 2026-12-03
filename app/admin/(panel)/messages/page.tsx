import { PageTitle } from "@/components/admin/AdminShell";
import { Inbox } from "@/components/admin/Inbox";
import { requireAdminPage } from "@/lib/auth";
import type { ContactMessage } from "@/lib/types";

export const metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ tab?: string; open?: string }> }) {
  const sp = await searchParams;
  const tab = ["inbox", "unread", "archived"].includes(sp.tab ?? "") ? sp.tab! : "inbox";
  const { supabase } = await requireAdminPage();
  let q = supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(300);
  if (tab === "inbox") q = q.neq("status", "archived");
  else q = q.eq("status", tab);
  const { data } = await q;
  return (
    <>
      <PageTitle title="Messages" description="Inquiries sent through the contact form." />
      <Inbox key={tab} messages={(data ?? []) as ContactMessage[]} tab={tab} openId={sp.open} />
    </>
  );
}
