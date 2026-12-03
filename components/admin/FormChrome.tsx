"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, Eye, Trash2 } from "lucide-react";
import type { ActionResult } from "@/app/admin/actions/common";
import { deleteAndReturn } from "@/app/admin/actions/content";
import { useToast } from "./Toast";
import { ConfirmDialog, Spinner, StatusBadge, useUnsavedWarning } from "./ui";

/** Toasts action results, tracks unsaved edits, and focuses the first invalid field. */
export function useFormFeedback(state: ActionResult<unknown>, formRef: React.RefObject<HTMLFormElement | null>) {
  const toast = useToast();
  const [dirty, setDirty] = useState(false);
  const first = useRef(true);
  useUnsavedWarning(dirty);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!state.message) return;
    toast(state.ok, state.message);
    if (state.ok) setDirty(false);
    else formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state, toast, formRef]);
  return { dirty, markDirty: () => setDirty(true), clean: () => setDirty(false) };
}

export function EditorHeader({
  backHref,
  backLabel,
  title,
  status,
  dirty,
  pending,
  previewHref,
  isNew,
  publishLabel = "Publish",
  allowArchive = true,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  status: string;
  dirty: boolean;
  pending: boolean;
  previewHref?: string;
  isNew: boolean;
  publishLabel?: string;
  allowArchive?: boolean;
}) {
  const published = status === "published";
  return (
    <div className="sticky top-14 z-20 -mx-4 mb-6 border-b border-line bg-cream/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8 lg:top-0">
      <Link href={backHref} className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-espresso"><ArrowLeft className="h-3.5 w-3.5" /> {backLabel}</Link>
      <div className="mt-1 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-2xl">{title}</h1>
          {!isNew && <StatusBadge status={status} />}
          {dirty && <span className="text-xs text-amber-800">Unsaved changes</span>}
          {pending && <span className="inline-flex items-center gap-1.5 text-xs text-muted"><Spinner className="h-3.5 w-3.5" /> Saving…</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {previewHref && <a href={previewHref} target="_blank" rel="noopener" className="btn-ghost h-10 min-h-[40px] px-4"><Eye className="h-4 w-4" /> Preview</a>}
          {published ? (
            <>
              <button type="submit" name="intent" value="draft" disabled={pending} className="btn-outline h-10 min-h-[40px] px-4">Unpublish</button>
              <button type="submit" name="intent" value="save" disabled={pending} className="btn-primary h-10 min-h-[40px] px-5">Save Changes</button>
            </>
          ) : (
            <>
              <button type="submit" name="intent" value={status === "archived" && allowArchive ? "save" : "draft"} disabled={pending} className="btn-outline h-10 min-h-[40px] px-4">{status === "archived" ? "Save" : "Save Draft"}</button>
              <button type="submit" name="intent" value="publish" disabled={pending} className="btn-primary h-10 min-h-[40px] px-5">{publishLabel}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function DangerZone({ table, id, title }: { table: "projects" | "journal_posts" | "products"; id: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <section className="rounded-card border border-red-200 bg-red-50/50 p-5">
      <h2 className="font-sans text-sm font-semibold text-red-900">Delete</h2>
      <p className="mt-1 text-xs text-red-900/80">Permanently removes this item. Unpublishing or archiving keeps it safe instead.</p>
      <button type="button" onClick={() => setOpen(true)} className="btn mt-3 h-10 min-h-[40px] border border-red-300 px-4 text-red-800 hover:bg-red-100"><Trash2 className="h-4 w-4" /> Delete permanently</button>
      <ConfirmDialog
        open={open}
        danger
        busy={pending}
        title="Delete permanently?"
        body={<>This can’t be undone. Media files stay in the library.</>}
        confirmText={title}
        confirmLabel="Delete permanently"
        onClose={() => setOpen(false)}
        onConfirm={() => start(async () => { const r = await deleteAndReturn(table, id, title); if (r && !r.ok) toast(false, r.message); setOpen(false); })}
      />
    </section>
  );
}
