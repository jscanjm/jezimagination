import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Header brand={settings.display_name} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
