import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ArticleView, CaseStudy, ProductDetail } from "@/components/site/Views";
import { StatusBadge } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getSettings, POST_SELECT, PRODUCT_SELECT, PROJECT_SELECT, toPostView, toProductView, toProjectView } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

const CONFIG = {
  project: { table: "projects", select: PROJECT_SELECT, edit: "/admin/portfolio" },
  post: { table: "journal_posts", select: POST_SELECT, edit: "/admin/journal" },
  product: { table: "products", select: PRODUCT_SELECT, edit: "/admin/products" },
} as const;

/** Admin-only preview of any item (draft, archived or published) using the real public layout. */
export default async function PreviewPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  const cfg = CONFIG[type as keyof typeof CONFIG];
  if (!cfg || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase } = await requireAdminPage();
  const [{ data }, settings] = await Promise.all([supabase.from(cfg.table).select(cfg.select).eq("id", id).maybeSingle(), getSettings()]);
  if (!data) notFound();
  const row = data as unknown as Record<string, unknown>;

  return (
    <>
      <div role="status" className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-3 bg-caramel px-4 py-2 text-center text-sm text-espresso">
        <strong>Preview</strong> <StatusBadge status={String(row.status)} />
        <span className="hidden sm:inline">This is how it will look once published.</span>
        <Link href={`${cfg.edit}/${id}`} className="font-semibold underline underline-offset-4">Back to editor</Link>
      </div>
      <Header brand={settings.display_name} />
      <main id="main">
        {type === "project" && <CaseStudy p={toProjectView(row)} />}
        {type === "post" && <ArticleView post={toPostView(row)} url={`${siteUrl()}/journal/${row.slug}`} author={`${settings.display_name} (${settings.full_name})`} />}
        {type === "product" && <ProductDetail p={toProductView(row)} />}
      </main>
      <Footer settings={settings} />
    </>
  );
}
