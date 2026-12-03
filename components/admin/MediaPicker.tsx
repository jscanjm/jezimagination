"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Film, ImageIcon, Search, X } from "lucide-react";
import type { LibraryAsset } from "@/lib/admin-data";
import { getMediaLibrary } from "@/app/admin/actions/media";
import { IMAGE_MIME, VIDEO_MIME } from "@/lib/constants";
import { UploadZone } from "./UploadZone";
import { Spinner } from "./ui";
import { cn } from "@/lib/utils";

export type Kind = "image" | "video";

export function Thumb({ asset, className = "" }: { asset: LibraryAsset | null; className?: string }) {
  if (!asset) return <div className={cn("flex items-center justify-center bg-beige/60 text-mocha/50", className)}><ImageIcon className="h-5 w-5" aria-hidden /></div>;
  if (asset.type === "video")
    return (
      <div className={cn("relative bg-espresso", className)}>
        <video src={asset.url} muted preload="metadata" className="h-full w-full object-cover" />
        <Film className="absolute left-2 top-2 h-4 w-4 text-cream" aria-hidden />
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={asset.url} alt={asset.alt} loading="lazy" className={cn("object-cover", className)} style={{ objectPosition: asset.focal }} />;
}

/** Library browser dialog. Calls onPick with one asset (or several when multiple). */
export function LibraryDialog({ open, onClose, onPick, kind, multiple = false }: { open: boolean; onClose: () => void; onPick: (a: LibraryAsset[]) => void; kind?: Kind; multiple?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<LibraryAsset[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>([]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setSel([]);
      setItems(null);
      getMediaLibrary().then((r) => (r.ok ? setItems(r.data ?? []) : setError(r.message)));
    }
    if (!open && d.open) d.close();
  }, [open]);

  const shown = (items ?? []).filter((a) => (!kind || a.type === kind) && (!q || a.fileName.toLowerCase().includes(q.toLowerCase()) || a.alt.toLowerCase().includes(q.toLowerCase())));
  const toggle = (a: LibraryAsset) => {
    if (!multiple) { onPick([a]); onClose(); return; }
    setSel((s) => (s.includes(a.id) ? s.filter((x) => x !== a.id) : [...s, a.id]));
  };

  return (
    <dialog ref={ref} onClose={onClose} className="h-[min(760px,calc(100vh-2rem))] w-[min(980px,calc(100vw-2rem))] rounded-card border border-line bg-cream p-0 text-ink shadow-lift backdrop:bg-espresso/40">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h2 className="font-serif text-xl text-espresso">Media library</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-beige"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <UploadZone compact accept={kind === "image" ? IMAGE_MIME.join(",") : kind === "video" ? VIDEO_MIME.join(",") : undefined} onUploaded={(a) => setItems((xs) => [a, ...(xs ?? [])])} />
          <div className="relative mt-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by file name or alt text" aria-label="Search media" className="field pl-10" />
          </div>
          {error && <p role="alert" className="mt-4 text-sm text-red-800">{error}</p>}
          {!items && !error && <div className="mt-10 flex justify-center text-muted"><Spinner className="h-6 w-6" /></div>}
          {items && shown.length === 0 && <p className="mt-10 text-center text-sm text-muted">No {kind ?? "media"} files yet. Upload one above.</p>}
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {shown.map((a) => {
              const on = sel.includes(a.id);
              return (
                <li key={a.id}>
                  <button type="button" onClick={() => toggle(a)} aria-pressed={multiple ? on : undefined} className={cn("group relative block w-full overflow-hidden rounded-xl border-2 text-left", on ? "border-mocha" : "border-transparent hover:border-caramel")}>
                    <Thumb asset={a} className="aspect-square w-full" />
                    {on && <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-mocha text-cream"><Check className="h-4 w-4" /></span>}
                    <span className="block truncate bg-white/90 px-2 py-1 text-[11px] text-muted">{a.fileName}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        {multiple && (
          <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="button" className="btn-primary" disabled={!sel.length} onClick={() => { onPick((items ?? []).filter((a) => sel.includes(a.id))); onClose(); }}>
              Add {sel.length || ""} selected
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}

/** Single-asset field: thumbnail + choose/replace/remove, posts the asset id via a hidden input. */
export function MediaPicker({ name, label, initial, kind = "image", hint, onChange }: { name: string; label: string; initial: LibraryAsset | null; kind?: Kind; hint?: string; onChange?: () => void }) {
  const [asset, setAsset] = useState<LibraryAsset | null>(initial);
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="label">{label}</p>
      <input type="hidden" name={name} value={asset?.id ?? ""} />
      <div className="flex items-center gap-4 rounded-xl border border-line bg-white/60 p-3">
        <Thumb asset={asset} className="h-20 w-24 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-espresso">{asset ? asset.fileName : "No file selected"}</p>
          {asset && !asset.alt && asset.type === "image" && <p className="text-xs text-amber-800">Missing alt text — add it in the Media Library.</p>}
          {hint && <p className="text-xs text-muted">{hint}</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn-outline h-9 min-h-[36px] px-4 text-xs" onClick={() => setOpen(true)}>{asset ? "Change" : "Choose / upload"}</button>
            {asset && <button type="button" className="btn-ghost h-9 min-h-[36px] px-3 text-xs" onClick={() => { setAsset(null); onChange?.(); }}>Remove</button>}
          </div>
        </div>
      </div>
      <LibraryDialog open={open} kind={kind} onClose={() => setOpen(false)} onPick={(a) => { setAsset(a[0]); onChange?.(); }} />
    </div>
  );
}
