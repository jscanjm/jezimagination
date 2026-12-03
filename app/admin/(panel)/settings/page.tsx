import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdminPage } from "@/lib/auth";
import { SETTINGS_SELECT, toSettingsView } from "@/lib/data";
import { toLibraryAsset } from "@/lib/admin-data";
import type { MediaRow } from "@/lib/types";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("site_settings").select(SETTINGS_SELECT).eq("id", 1).maybeSingle();
  const view = toSettingsView(data);
  const lib = (r: unknown) => (r ? toLibraryAsset(r as MediaRow) : null);
  const { hero, aboutPhoto, og, ...settings } = view;
  void hero; void aboutPhoto; void og;
  return <SettingsForm initial={settings} images={{ hero: lib(data?.hero), about: lib(data?.aboutPhoto), og: lib(data?.og) }} />;
}
