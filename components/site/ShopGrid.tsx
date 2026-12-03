"use client";

import { useMemo, useState } from "react";
import type { ProductView } from "@/lib/types";
import { FilterBar } from "./FilterBar";
import { ProductCard } from "./Cards";

export function ShopGrid({ products }: { products: ProductView[] }) {
  const [cat, setCat] = useState("All");
  const cats = useMemo(() => Array.from(new Set(products.map((p) => p.category).filter(Boolean))), [products]);
  const shown = cat === "All" ? products : products.filter((p) => p.category === cat);
  return (
    <div>
      {cats.length > 1 && (
        <div className="mb-6">
          <FilterBar label="Filter products by category" options={cats} value={cat} onChange={setCat} />
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
        {shown.map((p) => <ProductCard key={p.id} p={p} headingLevel="h2" />)}
      </div>
    </div>
  );
}
