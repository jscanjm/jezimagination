"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

type FieldDef<T> = { key: keyof T & string; label: string; multiline?: boolean; placeholder?: string };

/** Repeatable rows of small text fields (timeline entries, highlights, expertise cards…). */
export function ListEditor<T extends Record<string, string>>({
  items,
  onChange,
  fields,
  blank,
  addLabel,
  max,
}: {
  items: T[];
  onChange: (next: T[]) => void;
  fields: FieldDef<T>[];
  blank: T;
  addLabel: string;
  max?: number;
}) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="flex gap-2 rounded-xl border border-line bg-sand/40 p-3">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            {fields.map((f) => (
              <label key={f.key} className={f.multiline ? "text-xs text-muted sm:col-span-2" : "text-xs text-muted"}>
                {f.label}
                {f.multiline ? (
                  <textarea className="field mt-1 min-h-[72px] py-2" value={it[f.key] ?? ""} placeholder={f.placeholder} onChange={(e) => onChange(items.map((x, k) => (k === i ? { ...x, [f.key]: e.target.value } : x)))} />
                ) : (
                  <input className="field mt-1 min-h-[40px] py-2" value={it[f.key] ?? ""} placeholder={f.placeholder} onChange={(e) => onChange(items.map((x, k) => (k === i ? { ...x, [f.key]: e.target.value } : x)))} />
                )}
              </label>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="rounded-lg p-2 hover:bg-beige disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
            <button type="button" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="rounded-lg p-2 hover:bg-beige disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
            <button type="button" aria-label="Remove" onClick={() => onChange(items.filter((_, k) => k !== i))} className="rounded-lg p-2 text-red-800 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      ))}
      {(!max || items.length < max) && (
        <button type="button" onClick={() => onChange([...items, { ...blank }])} className="btn-outline h-10 min-h-[40px] px-4 text-xs"><Plus className="h-4 w-4" /> {addLabel}</button>
      )}
    </div>
  );
}
