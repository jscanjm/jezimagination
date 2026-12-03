import { PageTitle } from "@/components/admin/AdminShell";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { requireAdminPage } from "@/lib/auth";
import { listMedia, usageCounts } from "@/lib/admin-data";

export const metadata = { title: "Media Library" };

export default async function MediaPage() {
  const { supabase } = await requireAdminPage();
  const [items, usage] = await Promise.all([listMedia(supabase), usageCounts(supabase)]);
  return (
    <>
      <PageTitle title="Media Library" description="Upload, describe, reuse and replace your photos, designs and videos." />
      <MediaLibrary initial={items} usage={usage} />
    </>
  );
}
