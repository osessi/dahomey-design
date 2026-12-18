"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { wrapIndex } from "@/components/dahomey/refined/refined-core";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type Photo = { src: string; alt: string; caption?: string; /** « 12 mars 2026 ». */ date?: string };
export type Album = { id: string; label: string; photos: Photo[] };

/** Which way a swipe went, if it went far enough: -1 back, 1 forward, 0 none. */
export function swipeDirection(dx: number, dy: number, min = 48): -1 | 0 | 1 {
  if (Math.abs(dx) < min || Math.abs(dx) < Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}

/**
 * Photos sorted in albums (before, during, after; or by room, by day): tabs over a grid whose
 * first picture is large, and a full-screen viewer with the caption, the count, a strip of
 * thumbnails, the arrows and swipe. Tabs pattern for the albums; the viewer is a modal dialog
 * (Escape closes, focus goes back to the picture), ← and → move inside it.
 */
export function PhotoGallery({
  albums,
  label = "Albums",
  openLabel = (p: Photo) => `Agrandir : ${p.alt}`,
  closeLabel = "Fermer",
  prevLabel = "Photo précédente",
  nextLabel = "Photo suivante",
  className,
}: {
  albums: Album[];
  label?: string;
  openLabel?: (photo: Photo) => string;
  closeLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  className?: string;
}) {
  const [tab, setTab] = React.useState(0);
  const [at, setAt] = React.useState(0);
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const thumbs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const dialog = React.useRef<HTMLDialogElement>(null);
  const opener = React.useRef<HTMLElement | null>(null);
  const start = React.useRef<{ x: number; y: number } | null>(null);
  const base = React.useId();
  const album = albums[tab];
  const photos = album?.photos ?? [];
  const photo = photos[at];

  const open = (i: number, from: HTMLElement) => {
    opener.current = from;
    setAt(i);
    const d = dialog.current;
    if (d && !d.open) {
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    }
  };
  const close = () => {
    const d = dialog.current;
    if (d?.open) {
      if (typeof d.close === "function") d.close();
      else d.removeAttribute("open");
    }
  };
  const go = (by: number) => setAt((i) => wrapIndex(i + by, photos.length));

  React.useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => opener.current?.focus();
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);
  React.useEffect(() => {
    thumbs.current[at]?.scrollIntoView?.({ block: "nearest", inline: "center" });
  }, [at]);

  const onTabKey = (e: React.KeyboardEvent) => {
    const n = albums.length;
    const next = e.key === "ArrowRight" ? (tab + 1) % n : e.key === "ArrowLeft" ? (tab - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    setTab(next);
    tabs.current[next]?.focus();
  };

  const ghost = cn("grid size-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20", FOCUS, "focus-visible:ring-white focus-visible:ring-offset-black");

  return (
    <div className={cn("@container w-full", className)}>
      <div role="tablist" aria-label={label} onKeyDown={onTabKey} className="flex flex-wrap gap-1.5">
        {albums.map((a, i) => (
          <button
            key={a.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={`${base}-t-${a.id}`}
            role="tab"
            type="button"
            aria-selected={i === tab}
            aria-controls={`${base}-p`}
            tabIndex={i === tab ? 0 : -1}
            onClick={() => setTab(i)}
            className={cn(
              "flex h-8 items-center gap-2 rounded-full px-3.5 text-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] hover:text-foreground aria-selected:bg-foreground aria-selected:text-background aria-selected:shadow-none",
              FOCUS,
            )}
          >
            {a.label}
            <span className="font-mono text-[10.5px] opacity-70">{a.photos.length}</span>
          </button>
        ))}
      </div>

      <div id={`${base}-p`} role="tabpanel" aria-labelledby={album ? `${base}-t-${album.id}` : undefined} className="mt-4">
        <ul key={album?.id} className="grid grid-cols-2 gap-2 motion-safe:animate-[pg-in_.4s_ease-out] @min-[36rem]:grid-cols-3 @min-[52rem]:grid-cols-4">
          <style>{`@keyframes pg-in{from{opacity:0}to{opacity:1}}`}</style>
          {photos.map((p, i) => (
            <li key={p.src + i} className={cn(i === 0 && "col-span-2 row-span-2")}>
              <button type="button" aria-haspopup="dialog" aria-label={openLabel(p)} onClick={(e) => open(i, e.currentTarget)} className={cn("group/ph relative block aspect-square w-full overflow-hidden rounded-xl bg-[var(--surface-2,var(--muted))]", FOCUS)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/ph:scale-[1.04] motion-reduce:transition-none" />
                {p.date ? <span className="absolute bottom-2 left-2 rounded-md bg-background/90 px-1.5 py-0.5 font-mono text-[10px] text-foreground">{p.date}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialog}
        aria-label={photo?.alt}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          else if (e.key === "ArrowLeft") go(-1);
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white opacity-0 transition-[opacity,display,overlay] transition-discrete duration-300 backdrop:bg-black open:opacity-100 motion-reduce:transition-none starting:open:opacity-0"
      >
        {photo ? (
          <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
            <div className="flex items-center gap-3 px-4 py-3">
              <p className="font-mono text-[11.5px] text-white/70 tabular-nums">
                {album?.label} · {at + 1} / {photos.length}
              </p>
              <button type="button" onClick={close} aria-label={closeLabel} className={cn(ghost, "ml-auto")}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div
              className="relative flex touch-pan-y items-center justify-center px-2 sm:px-16"
              onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
              onPointerUp={(e) => {
                if (!start.current) return;
                const dir = swipeDirection(e.clientX - start.current.x, e.clientY - start.current.y);
                start.current = null;
                if (dir) go(dir);
              }}
            >
              <figure className="flex h-full max-h-full flex-col items-center justify-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={photo.src} src={photo.src} alt={photo.alt} draggable={false} className="max-h-[calc(100dvh-200px)] max-w-full rounded-lg object-contain select-none motion-safe:animate-[pg-in_.3s_ease-out]" />
                {photo.caption || photo.date ? (
                  <figcaption className="max-w-[40rem] text-center text-[13.5px] text-white/85">
                    {photo.caption}
                    {photo.date ? <span className="ml-2 font-mono text-[11px] text-white/60">{photo.date}</span> : null}
                  </figcaption>
                ) : null}
              </figure>
              <button type="button" onClick={() => go(-1)} aria-label={prevLabel} className={cn(ghost, "absolute left-3 hidden sm:grid")}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
                  <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button type="button" onClick={() => go(1)} aria-label={nextLabel} className={cn(ghost, "absolute right-3 hidden sm:grid")}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
                  <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto px-4 py-3 [scrollbar-width:none]">
              {photos.map((p, i) => (
                <button
                  key={p.src + i}
                  ref={(el) => {
                    thumbs.current[i] = el;
                  }}
                  type="button"
                  aria-label={p.alt}
                  aria-current={i === at ? "true" : undefined}
                  onClick={() => setAt(i)}
                  className={cn("relative size-14 shrink-0 overflow-hidden rounded-md opacity-50 transition-opacity hover:opacity-90 aria-[current=true]:opacity-100 aria-[current=true]:ring-2 aria-[current=true]:ring-white motion-reduce:transition-none", FOCUS, "focus-visible:ring-white focus-visible:ring-offset-black")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
