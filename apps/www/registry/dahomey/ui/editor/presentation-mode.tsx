/*
 * Presentation mode: slides full screen, one at a time. Arrows, Space, Page Up / Down, Home and End
 * move; F toggles full screen; Escape leaves. A click on the left third goes back, elsewhere
 * forward; a swipe works on touch screens. Controls fade out while the pointer rests and come back
 * on movement or focus. Transitions slide or fade, and are skipped under prefers-reduced-motion.
 *
 * The keys and the click zones follow Presenton's PresentationMode
 * (github.com/presenton/presenton, servers/nextjs/app/(presentation-generator)/components/PresentationMode.tsx,
 * Apache-2.0, © Presenton). Modified: rewritten with focus management, announcements, swipe,
 * idle controls, a progress bar and reduced-motion support.
 */
"use client";

import { ChevronLeft, ChevronRight, Maximize, Minimize, X } from "lucide-react";
import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { useControllableState, useReducedMotion } from "@/components/dahomey/editor/editor-ui";

export type PresentationTransition = "slide" | "fade" | "none";

export type PresentationModeProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** How many slides. */
  count: number;
  /** Draws one slide; it fills a 16:9 stage. */
  renderSlide: (index: number) => React.ReactNode;
  /** Slide titles, read out on each change. */
  titles?: string[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  transition?: PresentationTransition;
  /** Ask the browser for full screen when it opens (default true). */
  fullscreen?: boolean;
  locale?: "fr" | "en";
};

const COPY = {
  fr: {
    label: "Présentation",
    prev: "Diapositive précédente",
    next: "Diapositive suivante",
    close: "Quitter la présentation (Échap)",
    enter: "Plein écran (F)",
    exit: "Quitter le plein écran (F)",
    slide: (i: number, n: number, title?: string) => `Diapositive ${i} sur ${n}${title ? ` : ${title}` : ""}`,
    hint: "Flèches pour avancer, Échap pour quitter",
  },
  en: {
    label: "Presentation",
    prev: "Previous slide",
    next: "Next slide",
    close: "Leave the presentation (Esc)",
    enter: "Full screen (F)",
    exit: "Leave full screen (F)",
    slide: (i: number, n: number, title?: string) => `Slide ${i} of ${n}${title ? `: ${title}` : ""}`,
    hint: "Arrows to move, Esc to leave",
  },
} as const;

const STYLE = `
@keyframes dh-pres-in-next{from{opacity:0;transform:translateX(48px)}to{opacity:1;transform:none}}
@keyframes dh-pres-in-prev{from{opacity:0;transform:translateX(-48px)}to{opacity:1;transform:none}}
@keyframes dh-pres-fade{from{opacity:0}to{opacity:1}}
.dh-pres-slide-next{animation:dh-pres-in-next .38s cubic-bezier(.2,.8,.2,1) both}
.dh-pres-slide-prev{animation:dh-pres-in-prev .38s cubic-bezier(.2,.8,.2,1) both}
.dh-pres-fade{animation:dh-pres-fade .3s ease-out both}
@media (prefers-reduced-motion:reduce){.dh-pres-slide-next,.dh-pres-slide-prev,.dh-pres-fade{animation:none}}
`;

const BUTTON =
  "grid size-9 cursor-pointer place-items-center rounded-md text-[#d6d8cf] transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none [&_svg]:size-[18px]";

/** Slides full screen, driven by the keyboard, the pointer or a swipe. */
export function PresentationMode({
  open,
  onOpenChange,
  count,
  renderSlide,
  titles,
  transition = "slide",
  fullscreen = true,
  locale = "fr",
  ...props
}: PresentationModeProps) {
  const t = COPY[locale];
  const [index, setIndexRaw] = useControllableState(props.index, props.defaultIndex ?? 0, props.onIndexChange);
  const current = Math.min(Math.max(0, index), Math.max(0, count - 1));
  const [direction, setDirection] = React.useState<"next" | "prev">("next");
  const reduced = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  const [isFull, setIsFull] = React.useState(false);
  const [idle, setIdle] = React.useState(false);
  const idleTimer = React.useRef<number | undefined>(undefined);
  const leavingFull = React.useRef(false);

  const go = React.useCallback(
    (to: number) => {
      const next = Math.min(Math.max(0, to), count - 1);
      if (next === current) return;
      setDirection(next > current ? "next" : "prev");
      setIndexRaw(next);
    },
    [count, current, setIndexRaw],
  );

  const closeRef = React.useRef(onOpenChange);
  React.useLayoutEffect(() => {
    closeRef.current = onOpenChange;
  });
  const close = React.useCallback(() => closeRef.current(false), []);

  // Focus moves in on open and goes back on close; the page under it stops scrolling.
  React.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    root.current?.focus();
    return () => {
      html.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  // Full screen: asked on open, left on close. Leaving it with the browser's own Escape closes too.
  React.useEffect(() => {
    if (!open) return;
    const el = root.current;
    if (fullscreen && el?.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
    const onChange = () => {
      const full = document.fullscreenElement === el;
      setIsFull(full);
      if (!full && !leavingFull.current) close();
      leavingFull.current = false;
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (document.fullscreenElement === el) {
        leavingFull.current = true;
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, [open, fullscreen, close]);

  const toggleFull = React.useCallback(() => {
    const el = root.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      leavingFull.current = true;
      document.exitFullscreen?.().catch(() => {});
    } else el.requestFullscreen?.().catch(() => {});
  }, []);

  const wake = React.useCallback(() => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 2600);
  }, []);
  React.useEffect(() => {
    if (!open) return;
    idleTimer.current = window.setTimeout(() => setIdle(true), 2600);
    return () => {
      window.clearTimeout(idleTimer.current);
      setIdle(false);
    };
  }, [open, wake]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const onButton = (e.target as HTMLElement).closest("button");
    if (onButton && (e.key === "Enter" || e.key === " ")) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
      case "PageDown":
      case " ":
      case "Enter":
        go(current + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
      case "PageUp":
      case "Backspace":
        go(current - 1);
        break;
      case "Home":
        go(0);
        break;
      case "End":
        go(count - 1);
        break;
      case "Escape":
        close();
        break;
      case "f":
      case "F":
        toggleFull();
        break;
      case "Tab": {
        // Focus stays inside: the stage and its buttons.
        const items = [root.current, ...(root.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])].filter(Boolean) as HTMLElement[];
        const i = items.indexOf(document.activeElement as HTMLElement);
        const next = items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length];
        next?.focus();
        break;
      }
      default:
        return;
    }
    e.preventDefault();
    wake();
  };

  const swipe = React.useRef<{ x: number; y: number } | null>(null);

  if (!open || typeof document === "undefined") return null;

  const anim = reduced || transition === "none" ? "" : transition === "fade" ? "dh-pres-fade" : direction === "next" ? "dh-pres-slide-next" : "dh-pres-slide-prev";
  const showControls = !idle;

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t.label}
      aria-roledescription={locale === "fr" ? "diaporama" : "slideshow"}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onPointerMove={wake}
      className={cn("fixed inset-0 z-[100] flex flex-col bg-[#0d0e0b] outline-none", idle && "cursor-none")}
    >
      <style>{STYLE}</style>
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center p-3 sm:p-6"
        onPointerDown={(e) => {
          swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s || (e.target as HTMLElement).closest("button")) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) return go(current + (dx < 0 ? 1 : -1));
          if (Math.abs(dx) < 8) {
            const rect = e.currentTarget.getBoundingClientRect();
            go(current + (e.clientX - rect.left < rect.width / 3 ? -1 : 1));
          }
        }}
      >
        <div className="relative aspect-video w-[min(100%,calc((100dvh-120px)*16/9))] max-h-full overflow-hidden rounded-[6px] bg-surface-1 sm:w-[min(100%,calc((100dvh-140px)*16/9))]">
          <div key={current} className={cn("absolute inset-0", anim)}>
            {renderSlide(current)}
          </div>
        </div>
      </div>

      <div
        className={cn(
          "relative flex shrink-0 items-center gap-1 px-3 pb-3 transition-opacity duration-300 sm:px-6 sm:pb-5 motion-reduce:transition-none",
          showControls ? "opacity-100" : "opacity-0 focus-within:opacity-100",
        )}
      >
        <button type="button" className={BUTTON} onClick={() => go(current - 1)} disabled={current === 0} aria-label={t.prev}>
          <ChevronLeft />
        </button>
        <span className="min-w-[64px] text-center font-mono text-[12.5px] text-[#d6d8cf] tabular-nums" aria-hidden="true">
          {current + 1} / {count}
        </span>
        <button type="button" className={BUTTON} onClick={() => go(current + 1)} disabled={current >= count - 1} aria-label={t.next}>
          <ChevronRight />
        </button>
        <div aria-hidden="true" className="mx-3 h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${count ? ((current + 1) / count) * 100 : 0}%` }} />
        </div>
        <span className="mr-2 hidden text-[12px] text-[#9da095] md:inline">{t.hint}</span>
        {fullscreen && (
          <button type="button" className={BUTTON} onClick={toggleFull} aria-label={isFull ? t.exit : t.enter} aria-pressed={isFull}>
            {isFull ? <Minimize /> : <Maximize />}
          </button>
        )}
        <button type="button" className={BUTTON} onClick={close} aria-label={t.close}>
          <X />
        </button>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {t.slide(current + 1, count, titles?.[current])}
      </span>
    </div>,
    document.body,
  );
}
