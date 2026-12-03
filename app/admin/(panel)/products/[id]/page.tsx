import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdminPage } from "@/lib/auth";
import { loadProduct } from "@/lib/admin-edit";

export const metadata = { title: "Edit product" };
export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdminPage();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const product = await loadProduct(supabase, id);
  if (!product) notFound();
  return <ProductForm initial={product} />;
}
