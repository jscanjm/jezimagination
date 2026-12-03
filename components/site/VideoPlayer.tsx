import { Film } from "lucide-react";
import type { Asset } from "@/lib/types";
import { embedUrl } from "@/lib/utils";

/**
 * Plays an uploaded video file (native, accessible controls, never autoplays) or a
 * YouTube/Vimeo link. Keeps a fixed 16:9 or 9:16 ratio; shows a placeholder until set.
 */
export function VideoPlayer({
  url,
  file,
  poster,
  aspect = "16:9",
  title,
  captionsUrl,
}: {
  url?: string;
  file?: Asset | null;
  poster?: Asset | null;
  aspect?: "16:9" | "9:16";
  title: string;
  captionsUrl?: string;
}) {
  const ratio = aspect === "9:16" ? "aspect-[9/16] max-w-[380px]" : "aspect-video w-full";
  const embed = url ? embedUrl(url) : null;

  if (file?.type === "video" || (url && !embed && /\.(mp4|webm|mov)(\?|$)/i.test(url))) {
    const src = file?.url ?? url!;
    return (
      <figure className={`mx-auto ${aspect === "9:16" ? "max-w-[380px]" : ""}`}>
        <video
          controls
          playsInline
          preload="metadata"
          poster={poster?.url}
          className={`${ratio} mx-auto rounded-card bg-espresso object-contain`}
          aria-label={title}
        >
          <source src={src} type={file?.mime === "video/quicktime" ? "video/mp4" : file?.mime} />
          {captionsUrl && <track kind="captions" src={captionsUrl} srcLang="en" label="English" default />}
          <p className="p-6 text-cream">
            Your browser can’t play this video. <a href={src} className="underline">Download it instead</a>.
          </p>
        </video>
        {file?.caption && <figcaption className="mt-3 text-center text-sm text-muted">{file.caption}</figcaption>}
      </figure>
    );
  }

  if (embed) {
    return (
      <div className={`relative mx-auto overflow-hidden rounded-card bg-espresso ${ratio}`}>
        <iframe
          src={embed}
          title={title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    );
  }

  return (
    <div role="img" aria-label="Video placeholder" className={`mx-auto flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-mocha/35 bg-beige/70 ${ratio}`}>
      <Film className="h-6 w-6 text-mocha/50" strokeWidth={1.5} aria-hidden />
      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mocha/70">Video — add asset</span>
    </div>
  );
}
