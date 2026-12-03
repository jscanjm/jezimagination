"use client";

import { useId, useRef, useState } from "react";
import { Bold, Heading2, Italic, Link2, List, Quote } from "lucide-react";
import { Markdown } from "@/components/site/Markdown";
import { cn } from "@/lib/utils";

/** Markdown editor with a small formatting toolbar and live preview. */
export function MarkdownField({ name, label, defaultValue = "", rows = 8, error, hint, onChange }: { name: string; label: string; defaultValue?: string; rows?: number; error?: string; hint?: string; onChange?: () => void }) {
  const id = useId();
  const ta = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"write" | "preview">("write");

  const wrap = (before: string, after = before, placeholder = "text") => {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    setValue(next);
    onChange?.();
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, s + before.length + sel.length); });
  };
  const line = (prefix: string) => {
    const el = ta.current;
    if (!el) return;
    const s = value.lastIndexOf("\n", el.selectionStart - 1) + 1;
    setValue(value.slice(0, s) + prefix + value.slice(s));
    onChange?.();
    requestAnimationFrame(() => el.focus());
  };
  const tools = [
    { icon: Heading2, label: "Heading", fn: () => line("## ") },
    { icon: Bold, label: "Bold", fn: () => wrap("**") },
    { icon: Italic, label: "Italic", fn: () => wrap("_") },
    { icon: Quote, label: "Quote", fn: () => line("> ") },
    { icon: List, label: "Bulleted list", fn: () => line("- ") },
    { icon: Link2, label: "Link", fn: () => wrap("[", "](https://)", "link text") },
  ];

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="label mb-0">{label}</label>
        <div role="tablist" aria-label={`${label} mode`} className="flex rounded-full bg-beige/70 p-0.5 text-xs">
          {(["write", "preview"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("rounded-full px-3 py-1 capitalize", tab === t ? "bg-white text-espresso shadow-sm" : "text-muted")}>{t}</button>
          ))}
        </div>
      </div>
      <div className={cn("overflow-hidden rounded-xl border bg-white/80", error ? "border-red-700/60" : "border-line")}>
        {tab === "write" && (
          <div className="flex gap-0.5 border-b border-line px-2 py-1">
            {tools.map((t) => (
              <button key={t.label} type="button" title={t.label} aria-label={t.label} onClick={t.fn} className="rounded-md p-2 text-mocha hover:bg-beige/60"><t.icon className="h-4 w-4" /></button>
            ))}
          </div>
        )}
        <textarea
          ref={ta}
          id={id}
          name={name}
          value={value}
          rows={rows}
          onChange={(e) => { setValue(e.target.value); onChange?.(); }}
          className={cn("block w-full resize-y bg-transparent px-4 py-3 font-mono text-[13px] leading-relaxed text-espresso focus:outline-none", tab === "preview" && "hidden")}
          aria-invalid={!!error || undefined}
        />
        {tab === "preview" && (
          <div className="min-h-[120px] px-5 py-4">
            {value.trim() ? <Markdown className="prose-jezka prose-sm">{value}</Markdown> : <p className="text-sm text-muted">Nothing to preview yet.</p>}
          </div>
        )}
      </div>
      {error ? <p className="mt-1 text-xs text-red-800">{error}</p> : hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : <p className="mt-1 text-xs text-muted">Markdown supported: ## heading, **bold**, _italic_, - list, [link](https://…)</p>}
    </div>
  );
}
