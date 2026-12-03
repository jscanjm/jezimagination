import Link from "next/link";
import { Plus } from "lucide-react";
import { PageTitle } from "@/components/admin/AdminShell";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge } from "@/components/admin/ui";
import { DeletedToast } from "@/components/admin/DeletedToast";
import { requireAdminPage } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/utils";

export const metadata = { title: "Products" };
const SORTS: Record<string, { col: string; asc: boolean; label: string }> = {
  "": { col: "updated_at", asc: false, label: "Recently updated" },
  order: { col: "sort_order", asc: true, label: "Display order" },
  title: { col: "title", asc: true, label: "Name A–Z" },
};

export default async function ProductList({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { supabase } = await requireAdminPage();
  const sort = SORTS[sp.sort ?? ""] ?? SORTS[""];
  let q = supabase.from("products").select("id, title, slug, price, currency, lynk_url, availability, status, updated_at, is_demo").order(sort.col, { ascending: sort.asc });
  if (sp.q) q = q.ilike("title", `%${sp.q.replace(/[%_]/g, "")}%`);
  if (sp.status) q = q.eq("status", sp.status);
  const { data: rows } = await q;

  return (
    <>
      <DeletedToast />
      <PageTitle title="Products" description="Digital products and their Lynk purchase links." actions={<Link href="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" /> New product</Link>} />
      <ListToolbar q={sp.q} sort={sp.sort} filters={[{ name: "status", label: "Statuses", value: sp.status, options: ["published", "draft", "archived"] }]} sortOptions={Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label }))} />
      {!rows?.length ? (
        <div className="rounded-card border border-dashed border-caramel/60 bg-sand/60 p-10 text-center">
          <p className="font-serif text-xl text-espresso">{sp.q || sp.status ? "No products match these filters." : "No products yet."}</p>
          <Link href="/admin/products/new" className="btn-primary mt-5"><Plus className="h-4 w-4" /> New product</Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-card border border-line bg-white/70">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-beige/60 text-left text-[11px] uppercase tracking-wider text-mocha">
              <tr><th scope="col" className="px-4 py-3">Product</th><th scope="col" className="px-4 py-3">Price</th><th scope="col" className="px-4 py-3">Lynk</th><th scope="col" className="px-4 py-3">Status</th><th scope="col" className="px-4 py-3">Updated</th><th scope="col" className="px-4 py-3 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-sand/40">
                  <td className="px-4 py-3">
                    <Link href={`/admin/products/${r.id}`} className="font-medium text-espresso hover:underline">{r.title}</Link>
                    {r.is_demo && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">DEMO</span>}
                    <p className="text-xs text-muted">{r.availability.replace("_", " ")}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{formatPrice(r.price, r.currency) || "—"}</td>
                  <td className="px-4 py-3">{r.lynk_url ? <a href={r.lynk_url} target="_blank" rel="noopener noreferrer" className="text-xs text-mocha underline underline-offset-4">Open link</a> : <span className="text-xs text-amber-800">Missing</span>}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 text-muted">{formatDate(r.updated_at)}</td>
                  <td className="px-4 py-3"><RowActions table="products" id={r.id} title={r.title} slug={r.slug} status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
