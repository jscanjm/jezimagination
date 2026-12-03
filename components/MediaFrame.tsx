import Image from "next/image";
import { ImageIcon } from "lucide-react";
import type { Asset } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Renders an uploaded image, or — until Jezka adds one — a neutral placeholder that
 * keeps the final aspect ratio so the layout never jumps when the asset arrives.
 */
export function MediaFrame({
  asset,
  label,
  className,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
  rounded = "rounded-card",
  alt,
}: {
  asset: Asset | null | undefined;
  label: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  rounded?: string;
  alt?: string;
}) {
  if (asset && asset.type === "image") {
    return (
      <div className={cn("relative overflow-hidden bg-beige", rounded, className)}>
        <Image
          src={asset.url}
          alt={alt ?? asset.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
          style={{ objectPosition: asset.focal }}
        />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={`${label} (placeholder)`}
      className={cn("relative overflow-hidden bg-beige/70", rounded, className)}
    >
      <div className={cn("absolute inset-2 flex flex-col items-center justify-center gap-2 border border-dashed border-mocha/35 p-3 text-center", rounded)}>
        <ImageIcon aria-hidden className="h-5 w-5 text-mocha/50" strokeWidth={1.5} />
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mocha/70">{label}</span>
        <span className="text-[10px] uppercase tracking-[0.14em] text-muted/70">Add asset</span>
      </div>
    </div>
  );
}
