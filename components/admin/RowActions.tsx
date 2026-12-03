"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Archive, Eye, MoreHorizontal, Pencil, Star, Trash2, Upload, Undo2 } from "lucide-react";
import { deleteItem, setStatus, toggleFeatured } from "@/app/admin/actions/content";
import { useToast } from "./Toast";
import { ConfirmDialog, Spinner } from "./ui";

type Table = "projects" | "journal_posts" | "products";
const BASE: Record<Table, { admin: string; public: string; preview: string }> = {
  projects: { admin: "/admin/portfolio", public: "/work", preview: "project" },
  journal_posts: { admin: "/admin/journal", public: "/journal", preview: "post" },
  products: { admin: "/admin/products", public: "/shop", preview: "product" },
};

export function RowActions({ table, id, title, slug, status, featured }: { table: Table; id: string; title: string; slug: string; status: string; featured?: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState<null | "archive" | "delete">(null);
  const b = BASE[table];

  const run = (fn: () => Promise<{ ok: boolean; message: string }>) =>
    start(async () => {
      const r = await fn();
      toast(r.ok, r.message);
      setConfirm(null);
      setMenu(false);
      if (r.ok) router.refresh();
    });

  return (
    <div className="flex items-center justify-end gap-1">
      {pending && <Spinner className="mr-1 h-4 w-4 text-muted" />}
      <Link href={`${b.admin}/${id}`} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-espresso hover:bg-beige/70"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
      {status === "published" ? (
        <a href={`${b.public}/${slug}`} target="_blank" rel="noopener" className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-espresso hover:bg-beige/70"><Eye className="h-3.5 w-3.5" /> View</a>
      ) : (
        <a href={`/admin/preview/${b.preview}/${id}`} target="_blank" rel="noopener" className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-espresso hover:bg-beige/70"><Eye className="h-3.5 w-3.5" /> Preview</a>
      )}
      <div className="relative">
        <button type="button" aria-label={`More actions for ${title}`} aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-beige/70"><MoreHorizontal className="h-4 w-4" /></button>
        {menu && (
          <>
            <button type="button" aria-hidden tabIndex={-1} className="fixed inset-0 z-10 cursor-default" onClick={() => setMenu(false)} />
            <ul role="menu" className="absolute right-0 z-20 mt-1 w-48 overflow-hidden rounded-xl border border-line bg-cream py-1 text-sm shadow-lift">
              {status !== "published" ? (
                <li><button role="menuitem" type="button" onClick={() => run(() => setStatus(table, id, "published"))} className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-beige/60"><Upload className="h-4 w-4" /> Publish</button></li>
              ) : (
                <li><button role="menuitem" type="button" onClick={() => run(() => setStatus(table, id, "draft"))} className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-beige/60"><Undo2 className="h-4 w-4" /> Unpublish</button></li>
              )}
              {table !== "products" && (
                <li><button role="menuitem" type="button" onClick={() => run(() => toggleFeatured(table, id, !featured))} className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-beige/60"><Star className="h-4 w-4" /> {featured ? "Unfeature" : "Feature"}</button></li>
              )}
              {table !== "journal_posts" && status !== "archived" && (
                <li><button role="menuitem" type="button" onClick={() => { setConfirm("archive"); setMenu(false); }} className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-beige/60"><Archive className="h-4 w-4" /> Archive</button></li>
              )}
              <li><button role="menuitem" type="button" onClick={() => { setConfirm("delete"); setMenu(false); }} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-red-800 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Delete…</button></li>
            </ul>
          </>
        )}
      </div>
      <ConfirmDialog
        open={confirm === "archive"}
        title="Archive this item?"
        body="It will be hidden from the website but kept here. You can publish it again any time."
        confirmLabel="Archive"
        busy={pending}
        onClose={() => setConfirm(null)}
        onConfirm={() => run(() => setStatus(table, id, "archived"))}
      />
      <ConfirmDialog
        open={confirm === "delete"}
        title="Delete permanently?"
        body={<>This removes <strong>{title}</strong> for good and can’t be undone. Its media files stay in the library. Consider archiving instead.</>}
        confirmLabel="Delete permanently"
        confirmText={title}
        danger
        busy={pending}
        onClose={() => setConfirm(null)}
        onConfirm={() => run(() => deleteItem(table, id, title))}
      />
    </div>
  );
}
