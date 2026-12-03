import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import type { SettingsView } from "@/lib/types";
import { SOCIAL_ICONS, SvgIcon } from "@/components/BrandIcons";

export function SocialLinks({ links, className = "" }: { links: SettingsView["social_links"]; className?: string }) {
  const entries = (["instagram", "tiktok", "linkedin", "youtube"] as const).filter((k) => links[k]);
  if (!entries.length) return null;
  return (
    <ul className={`flex items-center gap-1 ${className}`}>
      {entries.map((k) => (
        <li key={k}>
          <a
            href={links[k]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${k[0].toUpperCase()}${k.slice(1)} (opens in a new tab)`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"
          >
            <SvgIcon icon={SOCIAL_ICONS[k]} className="h-[18px] w-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Sprig() {
  return (
    <svg aria-hidden viewBox="0 0 120 140" className="pointer-events-none absolute bottom-6 right-4 hidden h-36 w-32 text-caramel/40 lg:block" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
      <path d="M30 135C50 100 70 60 100 10" />
      <path d="M48 104c-14-6-22-18-22-30 12 2 22 14 22 30Z" />
      <path d="M58 86c12-10 26-12 36-8-6 10-20 14-36 8Z" />
      <path d="M66 70c-12-8-16-22-14-32 10 6 16 18 14 32Z" />
      <path d="M78 50c10-10 22-14 30-12-4 10-16 16-30 12Z" />
      <path d="M86 36c-8-8-10-18-8-26 8 4 12 14 8 26Z" />
    </svg>
  );
}

export function Footer({ settings }: { settings: SettingsView }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-espresso text-cream/85">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_.8fr_1fr_1fr] md:py-16">
        <div>
          <p className="font-serif text-4xl font-semibold text-cream">{settings.display_name.toUpperCase()}.</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/75">
            {settings.positioning}
            <br />
            {settings.content.footerTagline}
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="font-sans text-sm font-semibold text-cream">Explore</h2>
          <ul className="mt-3 space-y-0.5 text-sm">
            {NAV_LINKS.filter((l) => l.href !== "/contact").map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-[32px] items-center text-cream/75 hover:text-cream">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-sans text-sm font-semibold text-cream">Get in Touch</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-3 text-cream/75 hover:text-cream">
                  <Mail className="h-4 w-4" aria-hidden /> {settings.email}
                </a>
              </li>
            )}
            {settings.location && (
              <li className="inline-flex items-center gap-3 text-cream/75">
                <MapPin className="h-4 w-4" aria-hidden /> {settings.location}
              </li>
            )}
            {!settings.email && !settings.location && (
              <li>
                <Link href="/contact" className="text-cream/75 hover:text-cream">Send a message →</Link>
              </li>
            )}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-cream">Let’s Connect</h2>
          <SocialLinks links={settings.social_links} className="-ml-3 mt-2 text-cream" />
          <p className="mt-6 text-xs text-cream/55">
            © {year} {settings.display_name} ({settings.full_name}). All rights reserved.
          </p>
        </div>
      </div>
      <Sprig />
    </footer>
  );
}
