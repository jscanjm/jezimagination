import { Search } from "lucide-react";

/** Plain GET form: filters live in the URL, so they survive refresh and are shareable. */
export function ListToolbar({
  q,
  filters,
  sort,
  sortOptions,
}: {
  q?: string;
  filters: { name: string; label: string; value?: string; options: string[] }[];
  sort?: string;
  sortOptions: { value: string; label: string }[];
}) {
  return (
    <form method="get" className="mb-5 grid gap-3 rounded-card border border-line bg-white/60 p-3 md:grid-cols-[1fr_repeat(3,auto)_auto]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
        <input type="search" name="q" defaultValue={q} placeholder="Search by title" aria-label="Search by title" className="field pl-10" />
      </div>
      {filters.map((f) => (
        <select key={f.name} name={f.name} defaultValue={f.value ?? ""} aria-label={f.label} className="field md:w-44">
          <option value="">All {f.label.toLowerCase()}</option>
          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ))}
      <select name="sort" defaultValue={sort ?? ""} aria-label="Sort" className="field md:w-44">
        {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <button type="submit" className="btn-primary">Apply</button>
    </form>
  );
}
