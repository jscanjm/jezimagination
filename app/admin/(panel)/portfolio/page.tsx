import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { PageTitle } from "@/components/admin/AdminShell";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge } from "@/components/admin/ui";
import { DeletedToast } from "@/components/admin/DeletedToast";
import { requireAdminPage } from "@/lib/auth";
import { PROJECT_CATEGORIES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Portfolio" };

const SORTS: Record<string, { col: string; asc: boolean; label: string }> = {
  "": { col: "updated_at", asc: false, label: "Recently updated" },
  order: { col: "sort_order", asc: true, label: "Display order" },
  title: { col: "title", asc: true, label: "Title A–Z" },
  year: { col: "year", asc: false, label: "Year (newest)" },
};

export default async function PortfolioList({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { supabase } = await requireAdminPage();
  const sort = SORTS[sp.sort ?? ""] ?? SORTS[""];
  let q = supabase.from("projects").select("id, title, slug, category, status, featured, year, updated_at, is_demo").order(sort.col, { ascending: sort.asc, nullsFirst: false });
  if (sp.q) q = q.ilike("title", `%${sp.q.replace(/[%_]/g, "")}%`);
  if (sp.category) q = q.eq("category", sp.category);
  if (sp.status) q = q.eq("status", sp.status);
  const { data: rows } = await q;

  return (
    <>
      <DeletedToast />
      <PageTitle title="Portfolio" description="Add, edit, preview, publish or archive projects." actions={<Link href="/admin/portfolio/new" className="btn-primary"><Plus className="h-4 w-4" /> Add project</Link>} />
      <ListToolbar
        q={sp.q}
        sort={sp.sort}
        filters={[
          { name: "category", label: "Categories", value: sp.category, options: [...PROJECT_CATEGORIES] },
          { name: "status", label: "Statuses", value: sp.status, options: ["published", "draft", "archived"] },
        ]}
        sortOptions={Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label }))}
      />
      {!rows?.length ? (
        <div className="rounded-card border border-dashed border-caramel/60 bg-sand/60 p-10 text-center">
          <p className="font-serif text-xl text-espresso">{sp.q || sp.category || sp.status ? "No projects match these filters." : "No projects yet."}</p>
          <p className="mt-1 text-sm text-muted">Create your first case study to show it on the website.</p>
          <Link href="/admin/portfolio/new" className="btn-primary mt-5"><Plus className="h-4 w-4" /> Add project</Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-card border border-line bg-white/70">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-beige/60 text-left text-[11px] uppercase tracking-wider text-mocha">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Project title</th>
                <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                <th scope="col" className="px-4 py-3 font-semibold">Updated</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-sand/40">
                  <td className="px-4 py-3">
                    <Link href={`/admin/portfolio/${r.id}`} className="font-medium text-espresso hover:underline">{r.title}</Link>
                    {r.featured && <Star className="ml-2 inline h-3.5 w-3.5 fill-caramel text-caramel" aria-label="Featured" />}
                    {r.is_demo && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">DEMO</span>}
                    <p className="text-xs text-muted">/work/{r.slug}{r.year ? ` · ${r.year}` : ""}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{r.category}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 text-muted">{formatDate(r.updated_at)}</td>
                  <td className="px-4 py-3"><RowActions table="projects" id={r.id} title={r.title} slug={r.slug} status={r.status} featured={r.featured} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
