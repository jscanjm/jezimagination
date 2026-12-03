import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { EmptyState } from "@/components/site/Cards";
import { getProducts, getSettings } from "@/lib/data";
import { ShopGrid } from "@/components/site/ShopGrid";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Shop",
  description: "Digital products by Jezka — templates, guides and creative resources.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [products, s] = await Promise.all([getProducts(), getSettings()]);
  return (
    <>
      <PageHeader eyebrow="Digital shop" title={s.content.shop.heading} intro={s.content.shop.intro} />
      <div className="container-x pb-24">
        {products.length ? (
          <ShopGrid products={products} />
        ) : (
          <EmptyState title="The shop is opening soon." text="Digital products are being prepared. Check back shortly." />
        )}
      </div>
    </>
  );
}
