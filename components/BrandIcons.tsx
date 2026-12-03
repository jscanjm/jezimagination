import { siClaude, siFigma, siGooglegemini, siGooglesheets, siInstagram, siNotion, siTiktok, siYoutube } from "simple-icons";

type Icon = { path: string; title: string };
// LinkedIn isn't shipped by simple-icons; a minimal "in" mark drawn on a 24 grid.
const linkedin: Icon = {
  title: "LinkedIn",
  path: "M3 3h18v18H3V3Zm4.2 7.4H5v8.1h2.2v-8.1Zm-1.1-3.6a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm4.1 3.6v8.1h2.2v-4.3c0-1.1.4-1.9 1.5-1.9s1.4.8 1.4 2v4.2h2.2v-4.8c0-2.3-1.2-3.4-3-3.4-1.1 0-1.8.5-2.2 1.1v-1H10.2Z",
};

const TOOL_ICONS: Record<string, Icon> = {
  figma: siFigma,
  claude: siClaude,
  "claude code": siClaude,
  gemini: siGooglegemini,
  "google gemini": siGooglegemini,
  notion: siNotion,
  "google sheets": siGooglesheets,
};

export const SOCIAL_ICONS: Record<string, Icon> = { instagram: siInstagram, tiktok: siTiktok, linkedin, youtube: siYoutube };

export function SvgIcon({ icon, className }: { icon: Icon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d={icon.path} />
    </svg>
  );
}

/** Tool logo in a single brand tone; falls back to a monogram for tools without an icon. */
export function ToolGlyph({ name }: { name: string }) {
  const icon = TOOL_ICONS[name.trim().toLowerCase()];
  if (icon) return <SvgIcon icon={icon} className="h-6 w-6" />;
  const mono = name.trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return <span className="font-serif text-lg font-semibold leading-none">{mono}</span>;
}
