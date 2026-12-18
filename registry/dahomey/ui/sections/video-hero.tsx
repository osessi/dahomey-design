"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SectionIcon } from "@/components/dahomey/sections/section-ui";

/**
 * The hero's video. It starts on its own, with the sound when the browser allows it, otherwise
 * muted with an « Activer le son » pill; muted, it can loop a short teaser. A click anywhere on
 * it goes full screen with the sound, from the start the first time; « Fermer » (or Escape)
 * brings it back, muted, where it was. Off screen it pauses, back on screen it resumes. Under
 * prefers-reduced-motion nothing plays by itself: the poster waits for a click. Captions (WebVTT)
 * are offered to every viewer. iPhone, without the Fullscreen API on elements, gets a fixed
 * overlay instead.
 */

export type VideoHeroProps = {
  src: string;
  poster: string;
  /** Names the video for screen readers and on the poster. */
  title: string;
  /** « 0:13 », shown on the poster. */
  duration?: string;
  /** WebVTT captions, in the page's language. */
  captions?: { src: string; lang?: string; label?: string };
  /** Muted, loop the first seconds only. */
  teaser?: number;
  className?: string;
};

type FullscreenEl = HTMLDivElement & { webkitRequestFullscreen?: () => void };
type FullscreenDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };

export function VideoHero({ src, poster, title, duration, captions, teaser, className }: VideoHeroProps) {
  const frame = useRef<FullscreenEl>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [big, setBig] = useState(false);
  const [overlay, setOverlay] = useState(false);
  const [progress, setProgress] = useState(0);
  const bigRef = useRef(false);
  const restarted = useRef(false);
  /** True once the video was meant to play (autoplay or a click): only then does scrolling resume it. */
  const armed = useRef(false);
  useEffect(() => {
    bigRef.current = big;
  }, [big]);

  const soundOn = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (!restarted.current) {
      restarted.current = true;
      v.currentTime = 0;
    }
    armed.current = true;
    v.muted = false;
    v.volume = 1;
    setMuted(false);
    void v.play().catch(() => {});
  }, []);

  const soundOff = useCallback(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    setMuted(true);
    void v.play().catch(() => {});
  }, []);

  // Autoplay: with sound first; a refusal falls back to muted.
  useEffect(() => {
    const v = video.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => {
      armed.current = true;
      v.muted = false;
      v.play().then(
        () => setMuted(false),
        () => {
          v.muted = true;
          setMuted(true);
          void v.play().catch(() => {});
        },
      );
    }, 400);
    return () => window.clearTimeout(t);
  }, []);

  // Off screen: pause. Back: resume (never while full screen).
  useEffect(() => {
    const el = frame.current;
    const v = video.current;
    if (!el || !v) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (bigRef.current || !armed.current) return;
        if (entry.isIntersecting) void v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const close = useCallback(() => {
    const doc = document as FullscreenDoc;
    if (doc.fullscreenElement) void doc.exitFullscreen();
    else if (doc.webkitFullscreenElement) doc.webkitExitFullscreen?.();
    setBig(false);
    setOverlay(false);
    soundOff();
  }, [soundOff]);

  const open = useCallback(() => {
    const el = frame.current;
    if (!el) return;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => setOverlay(true));
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else setOverlay(true);
    setBig(true);
    soundOn();
  }, [soundOn]);

  useEffect(() => {
    const onChange = () => {
      const doc = document as FullscreenDoc;
      if (!(doc.fullscreenElement ?? doc.webkitFullscreenElement) && bigRef.current && !overlay) close();
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, [close, overlay]);

  useEffect(() => {
    if (!overlay) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = before;
      document.removeEventListener("keydown", onKey);
    };
  }, [overlay, close]);

  return (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-xl bg-[#0d0e0b]", className)} data-testid="video-hero">
      <div ref={frame} className={cn("bg-[#0d0e0b]", overlay ? "fixed inset-0 z-[300] grid place-items-center p-4" : "absolute inset-0")}>
        <div className={cn("relative size-full", overlay && "aspect-video h-auto max-w-[calc((100dvh-2rem)*16/9)]")}>
          <video
            ref={video}
            src={src}
            poster={poster}
            playsInline
            loop={!teaser}
            preload="metadata"
            aria-label={title}
            controls={big}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (teaser && v.muted && !bigRef.current && v.currentTime >= teaser) v.currentTime = 0;
              else if (teaser && !v.muted && v.ended) v.currentTime = 0;
              setProgress(v.duration ? v.currentTime / v.duration : 0);
            }}
            onEnded={(e) => {
              e.currentTarget.currentTime = 0;
              void e.currentTarget.play().catch(() => {});
            }}
            className="size-full object-cover"
          >
            {captions ? <track kind="captions" src={captions.src} srcLang={captions.lang ?? "fr"} label={captions.label ?? "Français"} default /> : null}
          </video>
        </div>

        {!big ? (
          <button type="button" onClick={open} aria-label={`Agrandir la vidéo avec le son : ${title}`} className="group absolute inset-0 z-10 grid cursor-pointer place-items-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring">
            {!playing ? (
              <span aria-hidden="true" className="grid size-16 place-items-center rounded-xl bg-primary text-primary-foreground transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
                <SectionIcon.play className="size-6 translate-x-px" />
              </span>
            ) : null}
            <span aria-hidden="true" className="absolute top-3 right-3 flex items-center gap-1.5 rounded-md bg-[#0d0e0b]/75 px-2 py-1 text-[11.5px] font-medium text-[#f5f6f0] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
              <SectionIcon.expand className="size-3.5" />
              Plein écran
            </span>
            {!playing ? (
              <span aria-hidden="true" className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-md bg-[#0d0e0b]/80 px-3 py-2 text-left text-[#f5f6f0]">
                <span className="truncate text-[13px] font-medium">{title}</span>
                {duration ? <span className="font-mono text-[11.5px] opacity-75">{duration}</span> : null}
              </span>
            ) : null}
          </button>
        ) : null}

        {!big && playing ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (muted) soundOn();
              else soundOff();
            }}
            aria-pressed={!muted}
            aria-label={muted ? "Activer le son" : "Couper le son"}
            className={cn(
              "absolute bottom-3 left-3 z-20 flex h-8 items-center gap-1.5 rounded-md text-[12.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              muted ? "bg-primary px-3 text-primary-foreground hover:bg-primary/90" : "w-8 justify-center bg-[#0d0e0b]/75 text-[#f5f6f0] hover:bg-[#0d0e0b]/90",
            )}
          >
            {muted ? (
              <>
                <SectionIcon.soundOff className="size-3.5" />
                Activer le son
              </>
            ) : (
              <SectionIcon.soundOn className="size-3.5" />
            )}
          </button>
        ) : null}

        {!big && playing ? (
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 z-10 h-[2px] bg-[#f5f6f0]/15">
            <span className="block h-full bg-primary" style={{ width: `${progress * 100}%` }} />
          </span>
        ) : null}

        {big ? (
          <button type="button" onClick={close} className="absolute top-4 right-4 z-20 flex h-10 items-center gap-2 rounded-md bg-[#0d0e0b]/80 px-3 text-sm font-medium text-[#f5f6f0] hover:bg-[#0d0e0b] focus-visible:ring-2 focus-visible:ring-[#f5f6f0] focus-visible:outline-none">
            <SectionIcon.close className="size-3.5" />
            Fermer
          </button>
        ) : null}
      </div>
    </div>
  );
}
