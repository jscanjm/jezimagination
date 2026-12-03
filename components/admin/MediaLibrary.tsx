"use client";

import { useRef, useState, useTransition } from "react";
import { Copy, Film, RefreshCw, Search, Trash2, X } from "lucide-react";
import type { LibraryAsset } from "@/lib/admin-data";
import { deleteMedia, updateMediaDetails } from "@/app/admin/actions/media";
import { formatBytes, formatDate, cn } from "@/lib/utils";
import { UploadZone } from "./UploadZone";
import { Thumb } from "./MediaPicker";
import { uploadFile } from "./upload";
import { useToast } from "./Toast";
import { ConfirmDialog, Spinner } from "./ui";

export function MediaLibrary({ initial, usage }: { initial: LibraryAsset[]; usage: Record<string, number> }) {
  const [items, setItems] = useState(initial);
  const [kind, setKind] = useState<"all" | "image" | "video">("all");
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState<string | null>(null);
  const sel = items.find((a) => a.id === selId) ?? null;
  const shown = items.filter((a) => (kind === "all" || a.type === kind) && (!q || `${a.fileName} ${a.alt}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      <UploadZone onUploaded={(a) => setItems((xs) => [a, ...xs])} />
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter by type" className="flex gap-1 rounded-full bg-beige/60 p-1 text-sm">
          {(["all", "image", "video"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cn("min-h-[36px] rounded-full px-4 capitalize", kind === k ? "bg-white text-espresso shadow-sm" : "text-muted")}>{k === "all" ? "All" : `${k}s`}</button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files" aria-label="Search files" className="field pl-10" />
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">{shown.length} file{shown.length === 1 ? "" : "s"}</p>
      {shown.length === 0 ? (
        <p className="mt-10 rounded-card border border-dashed border-line p-10 text-center text-sm text-muted">No files yet. Upload photos, screenshots, designs or videos above.</p>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => setSelId(a.id)} className={cn("group block w-full overflow-hidden rounded-xl border-2 bg-white text-left", selId === a.id ? "border-mocha" : "border-transparent hover:border-caramel")}>
                <Thumb asset={a} className="aspect-square w-full" />
                <span className="block px-2 py-1.5">
                  <span className="block truncate text-xs text-espresso">{a.fileName}</span>
                  <span className="flex items-center justify-between text-[11px] text-muted">
                    <span>{formatBytes(a.size)}</span>
                    <span className={usage[a.id] ? "text-emerald-800" : ""}>{usage[a.id] ? `In use (${usage[a.id]})` : "Unused"}</span>
                  </span>
                  {!a.alt && a.type === "image" && <span className="block text-[11px] text-amber-800">No alt text</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {sel && (
        <Details
          key={sel.id + sel.url}
          asset={sel}
          inUse={usage[sel.id] ?? 0}
          onClose={() => setSelId(null)}
          onChange={(a) => setItems((xs) => xs.map((x) => (x.id === a.id ? a : x)))}
          onDeleted={() => { setItems((xs) => xs.filter((x) => x.id !== sel.id)); setSelId(null); }}
        />
      )}
    </div>
  );
}

function Details({ asset, inUse, onClose, onChange, onDeleted }: { asset: LibraryAsset; inUse: number; onClose: () => void; onChange: (a: LibraryAsset) => void; onDeleted: () => void }) {
  const toast = useToast();
  const [alt, setAlt] = useState(asset.alt);
  const [caption, setCaption] = useState(asset.caption);
  const [focal, setFocal] = useState(asset.focal);
  const [pending, start] = useTransition();
  const [replacing, setReplacing] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [usageList, setUsageList] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const save = () =>
    start(async () => {
      const r = await updateMediaDetails({ id: asset.id, alt_text: alt, caption, focal_point: focal });
      toast(r.ok, r.message);
      if (r.ok) onChange({ ...asset, alt, caption, focal });
    });

  const replace = async (file: File) => {
    setReplacing(0);
    try {
      const a = await uploadFile(file, setReplacing, asset.id);
      onChange(a);
      toast(true, "File replaced everywhere it’s used.");
    } catch (e) {
      toast(false, (e as Error).message);
    } finally {
      setReplacing(null);
    }
  };

  const setFocalFromClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * 100);
    const y = Math.round(((e.clientY - r.top) / r.height) * 100);
    setFocal(`${x}% ${y}%`);
  };
  const [fx, fy] = focal.split(" ").map((v) => parseInt(v));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="File details">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-espresso/40" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-cream p-6 shadow-lift">
        <div className="flex items-start justify-between gap-3">
          <h2 className="break-all font-serif text-xl text-espresso">{asset.fileName}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-beige"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-4">
          {asset.type === "image" ? (
            <>
              <div className="relative cursor-crosshair overflow-hidden rounded-xl bg-beige" onClick={setFocalFromClick} title="Click to set the focal point">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset.url} alt={alt} className="w-full" />
                <span aria-hidden className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgba(61,43,32,.6)]" style={{ left: `${fx}%`, top: `${fy}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted">Click the image to set the focal point ({focal}). Crops keep this spot in view.</p>
            </>
          ) : (
            <video src={asset.url} controls preload="metadata" className="w-full rounded-xl bg-espresso"><Film /></video>
          )}
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted">
          <div><dt className="font-semibold text-mocha">Type</dt><dd>{asset.mime}</dd></div>
          <div><dt className="font-semibold text-mocha">Size</dt><dd>{formatBytes(asset.size)}</dd></div>
          {asset.width && <div><dt className="font-semibold text-mocha">Dimensions</dt><dd>{asset.width} × {asset.height}</dd></div>}
          <div><dt className="font-semibold text-mocha">Uploaded</dt><dd>{formatDate(asset.uploadedAt)}</dd></div>
        </dl>
        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="label">Alt text</span>
            <input className="field" value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} placeholder="Describe what’s in the image" />
            <span className="mt-1 block text-xs text-muted">Read aloud by screen readers. Used wherever the image appears.</span>
          </label>
          <label className="block">
            <span className="label">Caption</span>
            <input className="field" value={caption} maxLength={500} onChange={(e) => setCaption(e.target.value)} />
          </label>
          <button type="button" onClick={save} disabled={pending} className="btn-primary w-full">{pending && <Spinner />} Save details</button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2 border-t border-line pt-5">
          <button type="button" className="btn-outline h-10 min-h-[40px] px-3 text-xs" onClick={() => { navigator.clipboard?.writeText(asset.url); toast(true, "URL copied."); }}><Copy className="h-4 w-4" /> Copy URL</button>
          <button type="button" className="btn-outline h-10 min-h-[40px] px-3 text-xs" disabled={replacing !== null} onClick={() => fileRef.current?.click()}>
            {replacing !== null ? <><Spinner /> {replacing}%</> : <><RefreshCw className="h-4 w-4" /> Replace file</>}
          </button>
          <input ref={fileRef} type="file" className="sr-only" accept={asset.type === "image" ? "image/*" : "video/*"} aria-label="Choose replacement file" onChange={(e) => { const f = e.target.files?.[0]; if (f) replace(f); e.target.value = ""; }} />
          <button type="button" className="btn col-span-2 h-10 min-h-[40px] border border-red-300 px-3 text-xs text-red-800 hover:bg-red-50" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" /> Delete permanently</button>
        </div>
        {inUse > 0 && <p className="mt-2 text-xs text-muted">This file is in use in {inUse} place{inUse === 1 ? "" : "s"}. Replacing updates it everywhere.</p>}
        {usageList.length > 0 && (
          <div role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-semibold">Still in use — remove it from:</p>
            <ul className="mt-1 list-disc pl-4">{usageList.map((u) => <li key={u}>{u}</li>)}</ul>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={confirm}
        danger
        busy={pending}
        title="Delete this file permanently?"
        body="The file is removed from storage and can’t be recovered."
        confirmLabel="Delete"
        onClose={() => setConfirm(false)}
        onConfirm={() =>
          start(async () => {
            const r = await deleteMedia(asset.id);
            setConfirm(false);
            toast(r.ok, r.message);
            if (r.ok) onDeleted();
            else if (r.data?.usage) setUsageList(r.data.usage);
          })
        }
      />
    </div>
  );
}
