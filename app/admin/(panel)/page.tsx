import Link from "next/link";
import { BookOpen, Briefcase, ImagePlus, Mail, Plus, ShoppingBag } from "lucide-react";
import { PageTitle } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { supabase } = await requireAdminPage();
  const count = async (table: string, col?: string, val?: string) => {
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    if (col && val) q = q.eq(col, val);
    return (await q).count ?? 0;
  };
  const [pPub, pDraft, jPub, jDraft, prPub, prDraft, unread, recentMsgs, recentProjects, recentPosts] = await Promise.all([
    count("projects", "status", "published"),
    count("projects", "status", "draft"),
    count("journal_posts", "status", "published"),
    count("journal_posts", "status", "draft"),
    count("products", "status", "published"),
    count("products", "status", "draft"),
    count("contact_messages", "status", "unread"),
    supabase.from("contact_messages").select("id, name, subject, status, created_at").neq("status", "archived").order("created_at", { ascending: false }).limit(5),
    supabase.from("projects").select("id, title, status, updated_at").order("updated_at", { ascending: false }).limit(4),
    supabase.from("journal_posts").select("id, title, status, updated_at").order("updated_at", { ascending: false }).limit(4),
  ]);

  const stats = [
    { label: "Projects", value: pPub, sub: `${pDraft} draft${pDraft === 1 ? "" : "s"}`, href: "/admin/portfolio", icon: Briefcase },
    { label: "Articles", value: jPub, sub: `${jDraft} draft${jDraft === 1 ? "" : "s"}`, href: "/admin/journal", icon: BookOpen },
    { label: "Products", value: prPub, sub: `${prDraft} draft${prDraft === 1 ? "" : "s"}`, href: "/admin/products", icon: ShoppingBag },
    { label: "Messages", value: unread, sub: "unread", href: "/admin/messages", icon: Mail },
  ];
  const recent = [
    ...(recentProjects.data ?? []).map((r) => ({ ...r, kind: "Project", href: `/admin/portfolio/${r.id}` })),
    ...(recentPosts.data ?? []).map((r) => ({ ...r, kind: "Article", href: `/admin/journal/${r.id}` })),
  ].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 6);

  return (
    <>
      <PageTitle title="Dashboard" description="Here’s what’s happening on your website." />
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="block rounded-card border border-line bg-white/70 p-5 transition-shadow hover:shadow-soft">
              <s.icon className="h-5 w-5 text-mocha" aria-hidden />
              <p className="mt-3 text-sm font-semibold text-mocha">{s.label}</p>
              <p className="mt-1 font-serif text-3xl text-espresso">{s.value}</p>
              <p className="text-xs text-muted">{s.label === "Messages" ? s.sub : `published · ${s.sub}`}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-8">
        <h2 className="font-sans text-sm font-semibold text-espresso">Quick add</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/admin/portfolio/new" className="btn-primary"><Plus className="h-4 w-4" /> New project</Link>
          <Link href="/admin/journal/new" className="btn-outline"><Plus className="h-4 w-4" /> New article</Link>
          <Link href="/admin/products/new" className="btn-outline"><Plus className="h-4 w-4" /> New product</Link>
          <Link href="/admin/media" className="btn-outline"><ImagePlus className="h-4 w-4" /> Upload media</Link>
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-line bg-white/70 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-espresso">Latest messages</h2>
            <Link href="/admin/messages" className="text-xs text-mocha underline underline-offset-4">View all</Link>
          </div>
          {(recentMsgs.data ?? []).length === 0 ? (
            <p className="mt-6 text-sm text-muted">No messages yet. Inquiries from the contact form will appear here.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {(recentMsgs.data ?? []).map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages?open=${m.id}`} className="flex items-center gap-3 py-3 hover:bg-sand/50">
                    <StatusBadge status={m.status} />
                    <span className="min-w-0 flex-1 truncate text-sm"><strong className="font-semibold text-espresso">{m.name}</strong> <span className="text-muted">— {m.subject || "No subject"}</span></span>
                    <span className="shrink-0 text-xs text-muted">{formatDate(m.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-card border border-line bg-white/70 p-5">
          <h2 className="font-sans text-sm font-semibold text-espresso">Recently edited</h2>
          {recent.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Nothing yet — start by adding your first project.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link href={r.href} className="flex items-center gap-3 py-3 hover:bg-sand/50">
                    <span className="w-14 shrink-0 text-xs text-muted">{r.kind}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-espresso">{r.title}</span>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
