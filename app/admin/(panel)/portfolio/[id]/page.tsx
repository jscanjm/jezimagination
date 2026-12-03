import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { requireAdminPage } from "@/lib/auth";
import { loadProject } from "@/lib/admin-edit";

export const metadata = { title: "Edit project" };

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdminPage();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const project = await loadProject(supabase, id);
  if (!project) notFound();
  return <ProjectForm initial={project} />;
}
