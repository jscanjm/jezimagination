"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { LibraryAsset } from "@/lib/admin-data";
import { LibraryDialog, Thumb } from "./MediaPicker";

export type GalleryEntry = { asset: LibraryAsset; alt_text: string; caption: string };

export function GalleryEditor({ name, initial, onChange }: { name: string; initial: GalleryEntry[]; onChange?: () => void }) {
  const [items, setItems] = useState(initial);
  const [open, setOpen] = useState(false);
  const update = (next: GalleryEntry[]) => { setItems(next); onChange?.(); };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    update(next);
  };
  const payload = items.map((g, i) => ({ asset_id: g.asset.id, alt_text: g.alt_text, caption: g.caption, sort_order: i }));

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(payload)} />
      {items.length === 0 && <p className="rounded-xl border border-dashed border-line bg-sand/50 p-4 text-sm text-muted">No gallery images yet.</p>}
      <ol className="space-y-3">
        {items.map((g, i) => (
          <li key={g.asset.id + i} className="flex gap-3 rounded-xl border border-line bg-white/70 p-3">
            <Thumb asset={g.asset} className="h-20 w-24 shrink-0 rounded-lg" />
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              <label className="text-xs text-muted">
                Alt text
                <input className="field mt-1 min-h-[40px] py-2" value={g.alt_text} placeholder={g.asset.alt || "Describe the image"} onChange={(e) => update(items.map((x, k) => (k === i ? { ...x, alt_text: e.target.value } : x)))} />
              </label>
              <label className="text-xs text-muted">
                Caption
                <input className="field mt-1 min-h-[40px] py-2" value={g.caption} onChange={(e) => update(items.map((x, k) => (k === i ? { ...x, caption: e.target.value } : x)))} />
              </label>
            </div>
            <div className="flex flex-col gap-1">
              <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="rounded-lg p-2 hover:bg-beige disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="rounded-lg p-2 hover:bg-beige disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
              <button type="button" aria-label="Remove from gallery" onClick={() => update(items.filter((_, k) => k !== i))} className="rounded-lg p-2 text-red-800 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setOpen(true)} className="btn-outline mt-3 h-10 min-h-[40px] px-4 text-xs"><Plus className="h-4 w-4" /> Add images</button>
      <LibraryDialog open={open} multiple kind="image" onClose={() => setOpen(false)} onPick={(as) => update([...items, ...as.map((a) => ({ asset: a, alt_text: a.alt, caption: a.caption }))])} />
    </div>
  );
}
