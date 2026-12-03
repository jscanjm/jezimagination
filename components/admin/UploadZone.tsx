"use client";

import { useRef, useState } from "react";
import { RotateCcw, UploadCloud, X } from "lucide-react";
import type { LibraryAsset } from "@/lib/admin-data";
import { ACCEPT, uploadFile } from "./upload";
import { cn } from "@/lib/utils";

type Job = { key: string; file: File; pct: number; error?: string; done?: boolean };

export function UploadZone({ onUploaded, compact = false, accept = ACCEPT }: { onUploaded: (a: LibraryAsset) => void; compact?: boolean; accept?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [over, setOver] = useState(false);

  const run = async (job: Job) => {
    const set = (patch: Partial<Job>) => setJobs((js) => js.map((j) => (j.key === job.key ? { ...j, ...patch } : j)));
    set({ error: undefined, pct: 0 });
    try {
      const asset = await uploadFile(job.file, (pct) => set({ pct }));
      set({ done: true, pct: 100 });
      onUploaded(asset);
      setTimeout(() => setJobs((js) => js.filter((j) => j.key !== job.key)), 1500);
    } catch (e) {
      set({ error: (e as Error).message });
    }
  };

  const add = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files).map((file) => ({ key: `${file.name}-${file.size}-${Math.random()}`, file, pct: 0 }));
    setJobs((js) => [...js, ...next]);
    next.forEach(run);
  };

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={cn("flex flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed text-center transition-colors", compact ? "p-4" : "p-8", over ? "border-mocha bg-beige/60" : "border-line bg-sand/50")}
      >
        <UploadCloud className="h-6 w-6 text-mocha" aria-hidden />
        <p className="text-sm text-espresso">Drag files here, or</p>
        <button type="button" onClick={() => input.current?.click()} className="btn-outline h-10 min-h-[40px] px-4">Choose files</button>
        <p className="text-xs text-muted">Images up to 10 MB (JPG, PNG, WebP, AVIF, GIF) · Videos up to 100 MB (MP4, WebM, MOV)</p>
        <input ref={input} type="file" accept={accept} multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} aria-label="Choose files to upload" />
      </div>
      {jobs.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {jobs.map((j) => (
            <li key={j.key} className="rounded-xl border border-line bg-white/80 p-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-espresso">{j.file.name}</span>
                <span className="shrink-0 text-xs text-muted">{j.error ? "Failed" : j.done ? "Done" : `${j.pct}%`}</span>
              </div>
              {!j.error && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-beige" role="progressbar" aria-valuenow={j.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Uploading ${j.file.name}`}>
                  <div className="h-full bg-mocha transition-[width]" style={{ width: `${j.pct}%` }} />
                </div>
              )}
              {j.error && (
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-red-800">
                  <span>{j.error}</span>
                  <span className="flex gap-1">
                    <button type="button" onClick={() => run(j)} className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 text-espresso"><RotateCcw className="h-3 w-3" /> Retry</button>
                    <button type="button" aria-label="Dismiss" onClick={() => setJobs((js) => js.filter((x) => x.key !== j.key))} className="rounded-full border border-line p-1 text-espresso"><X className="h-3 w-3" /></button>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
