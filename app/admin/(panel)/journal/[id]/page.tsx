import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/PostForm";
import { requireAdminPage } from "@/lib/auth";
import { loadPost } from "@/lib/admin-edit";

export const metadata = { title: "Edit article" };
export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdminPage();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const post = await loadPost(supabase, id);
  if (!post) notFound();
  return <PostForm initial={post} />;
}
