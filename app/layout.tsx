import type { Metadata, Viewport } from "next";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/dm-sans";
import "@fontsource/caveat/500.css";
import "./globals.css";
import { getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: s.seo_title, template: `%s — ${s.display_name}.` },
    description: s.seo_description,
    openGraph: {
      type: "website",
      siteName: `${s.display_name}.`,
      title: s.seo_title,
      description: s.seo_description,
      images: s.og ? [{ url: s.og.url, alt: s.og.alt }] : undefined,
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#FAF7F1" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
