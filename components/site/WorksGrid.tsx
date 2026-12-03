"use client";

import { useEffect, useMemo, useState } from "react";
import type { ProjectView } from "@/lib/types";
import { FilterBar } from "./FilterBar";
import { EmptyState, ProjectCard } from "./Cards";

export function WorksGrid({
  projects,
  columns = "lg:grid-cols-4",
  showFilter = true,
  headingLevel = "h3",
}: {
  projects: ProjectView[];
  columns?: string;
  showFilter?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const [cat, setCat] = useState("All");
  const cats = useMemo(() => Array.from(new Set(projects.map((p) => p.category))), [projects]);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("category");
    if (q && cats.includes(q)) setCat(q);
  }, [cats]);
  const shown = cat === "All" ? projects : projects.filter((p) => p.category === cat);

  if (!projects.length) return <EmptyState title="Projects are on their way." text="New case studies will appear here as soon as they’re published." />;

  return (
    <div>
      {showFilter && cats.length > 1 && (
        <div className="mb-6">
          <FilterBar label="Filter projects by category" options={cats} value={cat} onChange={setCat} />
        </div>
      )}
      <p className="sr-only" aria-live="polite">{shown.length} projects shown</p>
      <div className={`grid gap-5 sm:grid-cols-2 ${columns}`}>
        {shown.map((p) => (
          <ProjectCard key={p.id} p={p} headingLevel={headingLevel} />
        ))}
      </div>
    </div>
  );
}
