"use client";

import { cn } from "@/lib/utils";

export function FilterBar({
  options,
  value,
  onChange,
  label,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {["All", ...options].map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
          className={cn(
            "min-h-[40px] shrink-0 rounded-full border px-4 text-[13px] transition-colors",
            value === o ? "border-espresso bg-espresso text-cream" : "border-line bg-white/60 text-ink hover:border-mocha",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
