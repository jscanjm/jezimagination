"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import type { Asset } from "@/lib/types";

type Item = { asset: Asset; href: string; title: string };

const SPEED = 40; // px per second

/**
 * Infinite strip of portfolio visuals.
 * - loops seamlessly (content rendered twice, offset wraps at one copy's width)
 * - pauses on hover, focus, or with the pause button
 * - drag with mouse / swipe with touch
 * - prefers-reduced-motion: no auto-scroll; becomes a plain horizontal scroller
 */
export function Marquee({ items, label }: { items: Item[]; label: string }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const offset = useRef(0);
  const hover = useRef(false);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  const apply = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const half = track.scrollWidth / 2;
    if (half > 0) {
      offset.current = ((offset.current % half) + half) % half;
      track.style.transform = `translate3d(${-offset.current}px,0,0)`;
    }
  }, []);

  useEffect(() => {
    if (reduced || items.length === 0) return;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(64, t - last);
      last = t;
      if (!paused && !hover.current && !drag.current) {
        offset.current += (SPEED * dt) / 1000;
        apply();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, reduced, items.length, apply]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (reduced) return;
    drag.current = { x: e.clientX, start: offset.current, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 4 && !drag.current.moved) {
      drag.current.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (drag.current.moved) {
      offset.current = drag.current.start - dx;
      apply();
    }
  };
  const endDrag = (e: React.PointerEvent) => {
    if (drag.current?.moved) {
      // swallow the click that would follow a drag
      const stop = (ev: Event) => { ev.preventDefault(); ev.stopPropagation(); };
      e.currentTarget.addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => e.currentTarget?.removeEventListener("click", stop, { capture: true }), 0);
    }
    drag.current = null;
  };

  const tiles = (copy: number) =>
    (items.length ? items : Array.from({ length: 8 }, () => null)).map((it, i) => (
      <li key={`${copy}-${i}`} className="shrink-0" aria-hidden={copy === 1 || undefined}>
        {it ? (
          <Link
            href={it.href}
            tabIndex={copy === 1 ? -1 : undefined}
            draggable={false}
            className="group relative block h-[86px] w-[124px] overflow-hidden rounded-lg border border-cream/25 bg-mocha/40 sm:h-[96px] sm:w-[148px]"
          >
            <Image src={it.asset.url} alt={copy === 1 ? "" : it.asset.alt || it.title} fill sizes="150px" draggable={false} className="object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: it.asset.focal }} />
          </Link>
        ) : (
          <div className="flex h-[86px] w-[124px] items-center justify-center rounded-lg border border-dashed border-cream/25 bg-white/[0.04] text-center text-[9px] font-semibold uppercase tracking-[0.16em] text-cream/45 sm:h-[96px] sm:w-[148px]">
            Work thumbnail
            <br />
            Add asset
          </div>
        )}
      </li>
    ));

  return (
    <section aria-label={label} className="relative bg-espresso text-cream">
      <div className="flex items-stretch">
        <div className="z-10 hidden shrink-0 items-center gap-4 bg-espresso py-6 pl-8 pr-6 shadow-[12px_0_24px_-8px_#3D2B20] md:flex lg:pl-16">
          <p className="max-w-[120px] font-serif text-[15px] italic leading-snug text-cream/85">{label}</p>
          <ArrowRight className="h-4 w-4 text-cream/70" aria-hidden />
        </div>
        <div
          className={reduced ? "flex-1 overflow-x-auto py-5" : "flex-1 cursor-grab touch-pan-y select-none overflow-hidden py-5 active:cursor-grabbing"}
          onMouseEnter={() => (hover.current = true)}
          onMouseLeave={() => (hover.current = false)}
          onFocus={() => (hover.current = true)}
          onBlur={() => (hover.current = false)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <ul ref={trackRef} className="flex w-max gap-4 px-4 will-change-transform">
            {tiles(0)}
            {!reduced && tiles(1)}
          </ul>
        </div>
        {!reduced && items.length > 0 && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="z-10 flex w-12 shrink-0 items-center justify-center bg-espresso text-cream/70 hover:text-cream"
            aria-label={paused ? "Play work carousel" : "Pause work carousel"}
            aria-pressed={paused}
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        )}
      </div>
    </section>
  );
}
