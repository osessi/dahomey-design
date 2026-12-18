"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, initials, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type StorySlide = {
  src: string;
  alt: string;
  caption?: string;
  /** ms, default 5000. */ duration?: number;
};
export type Story = {
  id: string;
  author: string;
  /** « il y a 2 h ». */ time?: string;
  avatar?: string;
  slides: StorySlide[];
};

const TEXT = {
  fr: {
    region: "Stories",
    prev: "Précédente",
    next: "Suivante",
    pause: "Pause",
    play: "Lecture",
    close: "Fermer",
    of: "sur",
    tray: "Stories à voir",
    seen: "vue",
    unseen: "nouvelle",
  },
  en: {
    region: "Stories",
    prev: "Previous",
    next: "Next",
    pause: "Pause",
    play: "Play",
    close: "Close",
    of: "of",
    tray: "Stories to watch",
    seen: "seen",
    unseen: "new",
  },
};

/** Where a viewer stands: the story, the slide in it. */
type Place = { story: number; slide: number };

function step(stories: Story[], at: Place, by: 1 | -1): Place | null {
  const s = stories[at.story];
  if (by === 1) {
    if (at.slide + 1 < s.slides.length) return { story: at.story, slide: at.slide + 1 };
    return at.story + 1 < stories.length ? { story: at.story + 1, slide: 0 } : null;
  }
  if (at.slide > 0) return { story: at.story, slide: at.slide - 1 };
  return at.story > 0 ? { story: at.story - 1, slide: stories[at.story - 1].slides.length - 1 } : at;
}

/**
 * A stories viewer for the web: full-bleed photos in a 9:16 frame, one bar per slide that fills
 * while the slide plays, the author and the time above. Tap the right two thirds for the next
 * slide, the left third for the previous one; press and hold to pause; drag down to close.
 * Keyboard: arrows, Space to pause, Escape to close. Playback rests in a hidden tab; under
 * prefers-reduced-motion nothing plays by itself: the bars show which slides are seen and the
 * arrows move on.
 */
export function StoryViewer({
  stories,
  initialStory = 0,
  onClose,
  onSeen,
  locale = "fr",
  className,
}: {
  stories: Story[];
  initialStory?: number;
  onClose?: () => void;
  /** Called once per slide shown: (story id, slide index). */
  onSeen?: (storyId: string, slide: number) => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const reduced = useReducedMotionPref();
  const [at, setAt] = React.useState<Place>({
    story: Math.min(initialStory, stories.length - 1),
    slide: 0,
  });
  const [elapsed, setElapsed] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [drag, setDrag] = React.useState(0);
  const press = React.useRef<{
    x: number;
    y: number;
    at: number;
    moved: boolean;
  } | null>(null);
  const story = stories[at.story];
  const slide = story.slides[at.slide];
  const duration = slide.duration ?? 5000;
  const playing = !reduced && !held && !paused;

  const go = React.useCallback(
    (by: 1 | -1) => {
      const next = step(stories, at, by);
      setElapsed(0);
      if (next) setAt(next);
      else onClose?.();
    },
    [stories, at, onClose],
  );

  React.useEffect(() => {
    onSeen?.(story.id, at.slide);
  }, [story.id, at.slide, onSeen]);

  React.useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const dt = document.visibilityState === "visible" ? now - last : 0;
      last = now;
      setElapsed((e) => e + dt);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, at]);

  React.useEffect(() => {
    if (elapsed >= duration) go(1);
  }, [elapsed, duration, go]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === " ") setPaused((p) => !p);
    else if (e.key === "Escape") onClose?.();
    else return;
    e.preventDefault();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    press.current = {
      x: e.clientX,
      y: e.clientY,
      at: performance.now(),
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setHeld(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const p = press.current;
    if (!p) return;
    const dy = e.clientY - p.y;
    if (Math.abs(dy) > 6 || Math.abs(e.clientX - p.x) > 6) p.moved = true;
    setDrag(Math.max(0, dy));
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    press.current = null;
    setHeld(false);
    if (!p) return;
    if (drag > 90) {
      setDrag(0);
      onClose?.();
      return;
    }
    setDrag(0);
    // A short tap moves; a long press only paused.
    if (!p.moved && performance.now() - p.at < 260) {
      const box = e.currentTarget.getBoundingClientRect();
      go(e.clientX - box.left < box.width / 3 ? -1 : 1);
    }
  };

  return (
    <div
      role="group"
      aria-roledescription={t.region}
      aria-label={`${story.author}, ${at.slide + 1} ${t.of} ${story.slides.length}`}
      tabIndex={0}
      onKeyDown={onKey}
      className={cn("relative mx-auto aspect-[9/16] w-full max-w-[360px] touch-none overflow-hidden rounded-2xl bg-[#0d0e0b] select-none", FOCUS, className)}
      style={{
        transform: drag ? `translateY(${drag * 0.6}px) scale(${1 - Math.min(drag, 300) / 2000})` : undefined,
        transition: drag ? "none" : "transform 220ms ease-out",
      }}
    >
      <div
        className="absolute inset-0"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => ((press.current = null), setHeld(false), setDrag(0))}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={slide.src} src={slide.src} alt={slide.alt} draggable={false} className="absolute inset-0 size-full object-cover" />
        {slide.caption ? <p className="absolute inset-x-0 bottom-0 bg-[rgb(13_14_11/0.62)] px-4 pt-3 pb-5 text-[14px] leading-snug text-[#f5f6f0]">{slide.caption}</p> : null}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 grid gap-3 px-3 pt-3">
        <div className="flex gap-1" aria-hidden="true">
          {story.slides.map((_, i) => {
            const fill = i < at.slide ? 1 : i > at.slide ? 0 : reduced ? 1 : Math.min(1, elapsed / duration);
            return (
              <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-[rgb(13_14_11/0.45)] shadow-[0_0_0_1px_rgb(13_14_11/0.25)]">
                <span className="block h-full origin-left rounded-full bg-[#f5f6f0]" style={{ transform: `scaleX(${fill})` }} />
              </span>
            );
          })}
        </div>
        <div className="flex items-center gap-2.5 text-[#f5f6f0]">
          <span className="flex min-w-0 items-center gap-2.5 rounded-full bg-[rgb(13_14_11/0.6)] py-1 pr-3.5 pl-1">
            {story.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={story.avatar} alt="" className="size-[30px] rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="grid size-[30px] place-items-center rounded-full bg-[rgb(245_246_240/0.2)] text-[11px] font-semibold">
                {initials(story.author)}
              </span>
            )}
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[13.5px] font-semibold">{story.author}</span>
              {story.time ? <span className="block font-mono text-[10.5px] text-[rgb(245_246_240/0.78)]">{story.time}</span> : null}
            </span>
          </span>
          <span className="pointer-events-auto ml-auto flex items-center gap-0.5 rounded-full bg-[rgb(13_14_11/0.6)] p-0.5">
            {reduced ? null : (
              <IconButton label={paused ? t.play : t.pause} onClick={() => setPaused((p) => !p)} d={paused ? "M5.5 3.8v8.4L12 8z" : "M6 4v8M10 4v8"} fill={paused} />
            )}
            {onClose ? <IconButton label={t.close} onClick={onClose} d="M4.5 4.5l7 7M11.5 4.5l-7 7" /> : null}
          </span>
        </div>
      </div>

      {/* Visible arrows for pointer users who do not tap and for keyboard users. */}
      <div className="pointer-events-none absolute inset-y-0 inset-x-1 flex items-center justify-between">
        <IconButton
          label={t.prev}
          onClick={() => go(-1)}
          d="M10 3.5 5.5 8l4.5 4.5"
          className="pointer-events-auto opacity-0 focus-visible:opacity-100 [@media(hover:hover)]:opacity-70"
          disabled={at.story === 0 && at.slide === 0}
        />
        <IconButton
          label={t.next}
          onClick={() => go(1)}
          d="M6 3.5 10.5 8 6 12.5"
          className="pointer-events-auto opacity-0 focus-visible:opacity-100 [@media(hover:hover)]:opacity-70"
        />
      </div>
    </div>
  );
}

function IconButton({ label, onClick, d, fill, className, disabled }: { label: string; onClick: () => void; d: string; fill?: boolean; className?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn("grid size-9 place-items-center rounded-full text-[#f5f6f0] hover:bg-[rgb(245_246_240/0.16)] disabled:invisible", FOCUS, className)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
        <path d={d} fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/**
 * The row of stories to open: a round photo per author inside a ring cut into one arc per
 * slide, arcs in the theme colour until seen. A list of buttons; the name says how many are new.
 */
export function StoryTray({
  stories,
  seen = {},
  onOpen,
  locale = "fr",
  className,
}: {
  stories: Story[];
  /** How many slides of each story were seen, by story id. */
  seen?: Record<string, number>;
  onOpen: (index: number) => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  return (
    <ul aria-label={t.tray} className={cn("flex gap-4 overflow-x-auto pb-1", className)}>
      {stories.map((s, i) => {
        const n = s.slides.length;
        const done = Math.min(n, seen[s.id] ?? 0);
        const gap = n > 1 ? 8 : 0;
        const arc = 360 / n;
        return (
          <li key={s.id} className="shrink-0">
            <button
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`${s.author} : ${n - done} ${t.unseen}${locale === "fr" && n - done > 1 ? "s" : ""}`}
              className={cn("grid w-[72px] justify-items-center gap-1.5 rounded-lg p-1", FOCUS)}
            >
              <span className="relative grid size-16 place-items-center">
                <svg viewBox="0 0 64 64" aria-hidden="true" className="absolute inset-0 size-full -rotate-90">
                  {Array.from({ length: n }, (_, k) => {
                    const r = 30;
                    const c = 2 * Math.PI * r;
                    const len = (c * (arc - gap)) / 360;
                    return (
                      <circle
                        key={k}
                        cx="32"
                        cy="32"
                        r={r}
                        fill="none"
                        strokeWidth="2.25"
                        strokeLinecap="round"
                        stroke={k < done ? "color-mix(in srgb, var(--foreground) 22%, transparent)" : "var(--primary)"}
                        strokeDasharray={`${len} ${c - len}`}
                        strokeDashoffset={-(c * (k * arc + gap / 2)) / 360}
                      />
                    );
                  })}
                </svg>
                {s.slides[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.avatar ?? s.slides[0].src} alt="" className="size-[52px] rounded-full object-cover" />
                ) : null}
              </span>
              <span className="w-full truncate text-center text-[12px] text-muted-foreground">{s.author}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
