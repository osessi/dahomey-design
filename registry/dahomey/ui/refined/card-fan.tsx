"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { fanPose } from "@/components/dahomey/refined/kit-core";
import { wrapIndex } from "@/components/dahomey/refined/refined-core";
import { FOCUS, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type FanCard = {
  id: string;
  title: string;
  /** A short line under the title: « Documentaire · 52 min ». */
  meta?: string;
  image: string;
  /** The image's text alternative; the title by default. */
  alt?: string;
  href?: string;
};

const TEXT = {
  fr: { prev: "Précédent", next: "Suivant", of: "sur", label: "Sélection" },
  en: { prev: "Previous", next: "Next", of: "of", label: "Selection" },
};

/**
 * Cards spread like a hand of cards: the active one upright in front, its neighbours turned
 * and set back on either side. Arrows, a click on a side card, a swipe or the arrow keys bring
 * another to the front; the active card's title, meta and counter sit under the fan. A
 * carousel for screen readers (region, slides with « 3 sur 7 », a polite live line).
 */
export function CardFan({
  cards,
  defaultIndex,
  label,
  cardWidth = 220,
  spread = 7,
  onSelect,
  locale = "fr",
  className,
}: {
  cards: FanCard[];
  /** The card in front at first; the middle one by default. */
  defaultIndex?: number;
  /** The carousel's name: « Films de la semaine ». */
  label?: string;
  /** The card width in px on wide screens (it shrinks with its container). */
  cardWidth?: number;
  /** Degrees between two neighbours. */
  spread?: number;
  onSelect?: (card: FanCard, index: number) => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const reduced = useReducedMotionPref();
  const [active, setActive] = React.useState(() => defaultIndex ?? Math.floor((cards.length - 1) / 2));
  const stage = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(cardWidth);
  const [reach, setReach] = React.useState(3);
  React.useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const read = () => {
      const w = Math.min(cardWidth, Math.max(140, el.clientWidth * 0.36));
      setWidth(w);
      // As many neighbours a side as fit inside the stage, so no card is cut by its edge.
      setReach(Math.max(1, Math.min(3, Math.floor((el.clientWidth / 2 - w * 0.7) / (w * 0.34)))));
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cardWidth]);

  const go = (i: number) => {
    const next = wrapIndex(i, cards.length);
    setActive(next);
    const card = cards[next];
    if (card) onSelect?.(card, next);
  };

  const drag = React.useRef<{ x: number; id: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    drag.current = { x: e.clientX, id: e.pointerId };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = drag.current;
    drag.current = null;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: cards.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    go(keys[e.key]);
  };

  const height = Math.round(width * 1.42);
  const current = cards[active];
  if (!current) return null;

  return (
    <section aria-roledescription="carousel" aria-label={label ?? t.label} className={cn("w-full text-foreground", className)} onKeyDown={onKeyDown}>
      <div
        ref={stage}
        className="relative mx-auto w-full touch-pan-y overflow-hidden select-none"
        style={{ height: height + 96 }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      >
        {cards.map((card, i) => {
          // The shortest way round, so the fan wraps.
          let offset = i - active;
          if (offset > cards.length / 2) offset -= cards.length;
          if (offset < -cards.length / 2) offset += cards.length;
          const pose = fanPose(offset, { spread, step: width * 0.34, reach });
          const isActive = offset === 0;
          return (
            <div
              key={card.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} ${t.of} ${cards.length} : ${card.title}`}
              aria-hidden={pose.hidden || undefined}
              inert={!isActive || undefined}
              className={cn("absolute top-6 left-1/2 origin-[50%_120%]", !reduced && "transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]")}
              style={{
                width,
                height,
                marginLeft: -width / 2,
                zIndex: pose.z,
                opacity: pose.hidden ? 0 : 1,
                transform: `translateX(${pose.x}px) translateY(${pose.y}px) rotate(${pose.rotate}deg) scale(${pose.scale})`,
              }}
            >
              <div
                className={cn(
                  "relative size-full overflow-hidden rounded-xl bg-[var(--surface-2,var(--muted))] shadow-[0_22px_44px_-26px_rgb(0_0_0/0.65),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={card.image} alt={card.alt ?? card.title} draggable={false} className="size-full object-cover" loading={Math.abs(offset) > 2 ? "lazy" : undefined} />
                {!isActive ? <span aria-hidden="true" className="absolute inset-0 bg-[color-mix(in_srgb,var(--background)_38%,transparent)]" /> : null}
                {isActive && card.href ? (
                  <a href={card.href} className={cn("absolute inset-0 rounded-xl", FOCUS)}>
                    <span className="sr-only">{card.title}</span>
                  </a>
                ) : null}
              </div>
              {!isActive && !pose.hidden ? <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => go(i)} className="absolute inset-0 cursor-pointer rounded-xl" /> : null}
            </div>
          );
        })}
      </div>

      <div className="mx-auto mt-1 flex max-w-[520px] items-center gap-3 px-1">
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label={t.prev}
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full text-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] hover:bg-[var(--surface-2,var(--muted))]",
            FOCUS,
          )}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
            <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="min-w-0 flex-1 text-center" aria-live="polite" aria-atomic="true">
          <p className="truncate text-[15px] font-semibold tracking-[-0.01em]">{current.title}</p>
          <p className="truncate font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
            <span className="tabular-nums">
              {String(active + 1).padStart(2, "0")} / {String(cards.length).padStart(2, "0")}
            </span>
            {current.meta ? <span> · {current.meta}</span> : null}
          </p>
        </div>
        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label={t.next}
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full text-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] hover:bg-[var(--surface-2,var(--muted))]",
            FOCUS,
          )}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
            <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  );
}
