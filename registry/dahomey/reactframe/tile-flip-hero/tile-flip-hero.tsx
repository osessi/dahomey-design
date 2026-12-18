"use client";

/**
 * Tile Flip Hero, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type TileFlipTheme = "dark" | "light";

export interface TileSlide {
  image: string;
  alt?: string;
  /** Small line above the title. */
  place?: string;
  title: string;
  description?: string;
  cta?: { label: string; href?: string; onClick?: () => void };
}

export interface TileFlipHeroProps extends React.ComponentPropsWithoutRef<"section"> {
  theme?: TileFlipTheme;
  slides?: TileSlide[];
  /** Tiles across and down. */
  columns?: number;
  rows?: number;
  /** Seconds between flips. 0 turns autoplay off. */
  interval?: number;
  /** Space between tiles, in px. */
  gap?: number;
  /** Height from tablet width up, in px. */
  minHeight?: number;
  onSlideChange?: (index: number) => void;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 80%, transparent)",
    scrim: "9,9,9",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    chip: "color-mix(in srgb, var(--foreground) 50%, transparent)",
  },
  light: {
    bg: "var(--background)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 76%, transparent)",
    scrim: "247,246,242",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    chip: "rgba(247,246,242,0.72)",
  },
};

const DEFAULT_SLIDES: TileSlide[] = [
  {
    image: "/demo-media/photos/kente-variete.webp",
    alt: "Hot air balloons over the rock valleys of Cappadocia at sunrise",
    place: "Cappadocia, Türkiye",
    title: "Rise before the sun",
    description:
      "Four mornings in the valleys, with a cave room to come back to.",
    cta: { label: "See this trip" },
  },
  {
    image: "/demo-media/photos/cotonou-fleurs.webp",
    alt: "Boats anchored in a turquoise bay, seen from above",
    place: "Göcek, Türkiye",
    title: "Anchor somewhere quiet",
    description:
      "A week between twelve bays, with a skipper who knows them all.",
    cta: { label: "See this trip" },
  },
  {
    image: "/demo-media/photos/kente-metier.webp",
    alt: "A silver car on a winding mountain road",
    place: "Transfăgărășan, Romania",
    title: "Take the long road",
    description:
      "Nine days of switchbacks, with the car and the hotels sorted.",
    cta: { label: "See this trip" },
  },
];

const TURN = 760;

function useReducedMotion() {
  return React.useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function Slice({
  slide,
  col,
  row,
  columns,
  rows,
}: {
  slide: TileSlide;
  col: number;
  row: number;
  columns: number;
  rows: number;
}) {
  return (
    // Every tile holds the whole photo, shifted so only its own piece shows.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={slide.image}
      alt=""
      draggable={false}
      className="absolute max-w-none object-cover select-none"
      style={{
        width: `${columns * 100}%`,
        height: `${rows * 100}%`,
        left: `${-col * 100}%`,
        top: `${-row * 100}%`,
      }}
    />
  );
}

export function TileFlipHero({
  theme: themeProp,
  slides = DEFAULT_SLIDES,
  columns = 8,
  rows = 6,
  interval = 5,
  gap = 2,
  minHeight = 720,
  onSlideChange,
  className,
  style,
  ...props
}: TileFlipHeroProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLElement>(null);
  const n = slides.length;
  // Each step turns every tile half a turn. The side coming round is given its new slide while it faces away.
  const [wave, setWave] = React.useState({ step: 0, col: 0, row: 0 });
  const [playing, setPlaying] = React.useState(true);
  const [seen, setSeen] = React.useState(true);
  const { step } = wave;
  const index = step % n;
  const even = step % 2 === 0 ? step : step - 1;
  const odd = step % 2 === 1 ? step : step - 1;
  const sideA = slides[even % n];
  const sideB = slides[(odd + n) % n];

  const go = React.useCallback(
    (col: number, row: number, to?: number) => {
      setWave((w) => {
        // Forward to the requested slide, or just the next one.
        const ahead = to === undefined ? 1 : (to - (w.step % n) + n) % n || n;
        return { step: w.step + ahead, col, row };
      });
    },
    [n],
  );

  React.useEffect(() => {
    onSlideChange?.(index);
  }, [index, onSlideChange]);

  // Have the next photo ready before its tiles come round.
  React.useEffect(() => {
    const next = new Image();
    next.src = slides[(index + 1) % n].image;
  }, [index, n, slides]);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) =>
      setSeen(entry.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!interval || !playing || !seen || reduce || n < 2) return;
    const timer = window.setTimeout(() => {
      // The wave starts from a different corner each time.
      const corner = step % 4;
      go(corner % 2 ? columns - 1 : 0, corner > 1 ? rows - 1 : 0);
    }, interval * 1000);
    return () => window.clearTimeout(timer);
  }, [interval, playing, seen, reduce, n, step, columns, rows, go]);

  const tiles: { col: number; row: number }[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) tiles.push({ col, row });
  }

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Featured trips"
      className={cn("@container relative w-full overflow-hidden", className)}
      style={
        {
          "--h": `${minHeight}px`,
          background: pal.bg,
          color: pal.text,
          fontFamily: "var(--font-sans)",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <div className="relative flex min-h-[640px] flex-col justify-end @[640px]:min-h-[var(--h)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 grid cursor-pointer"
          // Worked out from the position, so the gaps between tiles count too.
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            go(
              Math.min(
                columns - 1,
                Math.floor(((e.clientX - r.left) / r.width) * columns),
              ),
              Math.min(
                rows - 1,
                Math.floor(((e.clientY - r.top) / r.height) * rows),
              ),
            );
          }}
          style={{
            gap,
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          }}
        >
          {tiles.map(({ col, row }) => {
            const distance = Math.hypot(col - wave.col, row - wave.row);
            const delay = reduce ? 0 : Math.round(distance * 62);
            const showA = step % 2 === 0;
            const face =
              "absolute inset-0 overflow-hidden [-webkit-backface-visibility:hidden] [backface-visibility:hidden]";
            const swap = {
              transitionProperty: "opacity",
              transitionDuration: "0ms",
              transitionDelay: reduce ? "0ms" : `${delay + TURN * 0.42}ms`,
            };
            return (
              <div
                key={`${col}-${row}`}
                className="group relative [perspective:900px]"
              >
                <div
                  className="relative size-full [transform-style:preserve-3d]"
                  style={{
                    transform: `rotateY(${step * 180}deg)`,
                    transition: reduce
                      ? "none"
                      : `transform ${TURN}ms cubic-bezier(0.45,0.05,0.2,1) ${delay}ms`,
                  }}
                >
                  <div
                    className={face}
                    style={{ ...swap, opacity: showA ? 1 : 0 }}
                  >
                    <Slice
                      slide={sideA}
                      col={col}
                      row={row}
                      columns={columns}
                      rows={rows}
                    />
                  </div>
                  <div
                    className={face}
                    style={{
                      ...swap,
                      opacity: showA ? 0 : 1,
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <Slice
                      slide={sideB}
                      col={col}
                      row={row}
                      columns={columns}
                      rows={rows}
                    />
                  </div>
                </div>
                {/* Kept outside the 3D element: a filter on it would flatten the tile and hide both faces. */}
                <span className="pointer-events-none absolute inset-0 bg-surface-1 opacity-0 transition-opacity duration-200 group-hover:opacity-10" />
              </div>
            );
          })}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(to top, rgba(${pal.scrim},0.9) 0%, rgba(${pal.scrim},0.55) 26%, rgba(${pal.scrim},0) 56%)`,
          }}
        />

        <div className="pointer-events-none relative flex flex-col gap-5 p-6 @[720px]:flex-row @[720px]:items-end @[720px]:justify-between @[720px]:p-10">
          {/* All the captions share one cell, so a longer one never changes the height. */}
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)]">
            {slides.map((s, i) => {
              const on = i === index;
              return (
                <div
                  key={s.title}
                  aria-hidden={!on}
                  inert={!on}
                  className="col-start-1 row-start-1 self-end motion-safe:transition-[opacity,transform] motion-safe:duration-500"
                  style={{
                    opacity: on ? 1 : 0,
                    transform: on ? "none" : "translateY(10px)",
                    transitionDelay: on ? "280ms" : "0ms",
                  }}
                >
                  {s.place && (
                    <p
                      className="m-0 text-[13px] font-medium"
                      style={{ color: pal.sub }}
                    >
                      {s.place}
                    </p>
                  )}
                  <h1 className="m-0 mt-1.5 max-w-[14ch] text-[42px] leading-[1.02] font-medium tracking-[-0.035em] @[720px]:text-[64px]">
                    {s.title}
                  </h1>
                  {s.description && (
                    <p
                      className="m-0 mt-3 max-w-[40ch] text-[15px] leading-snug"
                      style={{ color: pal.sub }}
                    >
                      {s.description}
                    </p>
                  )}
                  {s.cta &&
                    (s.cta.href ? (
                      <a
                        href={s.cta.href}
                        className="pointer-events-auto mt-4 inline-flex h-10 items-center rounded-full px-5 text-[13.5px] font-semibold no-underline transition-opacity hover:opacity-85"
                        style={{ background: pal.btn, color: pal.btnText }}
                      >
                        {s.cta.label}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={s.cta.onClick}
                        className="pointer-events-auto mt-4 inline-flex h-10 cursor-pointer items-center rounded-full px-5 text-[13.5px] font-semibold transition-opacity hover:opacity-85"
                        style={{ background: pal.btn, color: pal.btnText }}
                      >
                        {s.cta.label}
                      </button>
                    ))}
                </div>
              );
            })}
          </div>

          <div
            className="pointer-events-auto flex h-10 shrink-0 items-center gap-1 self-start rounded-full pr-1 pl-3.5  @[720px]:self-auto"
            style={{ background: pal.chip }}
          >
            {slides.map((s, i) => (
              <button
                key={s.title}
                type="button"
                aria-label={`Show ${s.title}`}
                aria-current={i === index}
                onClick={() => {
                  if (i !== index)
                    go(Math.floor(columns / 2), Math.floor(rows / 2), i);
                }}
                className="h-6 cursor-pointer px-1"
              >
                <span
                  className="block h-1.5 rounded-full transition-[width,opacity] duration-300"
                  style={{
                    width: i === index ? 22 : 6,
                    opacity: i === index ? 1 : 0.45,
                    background: pal.text,
                  }}
                />
              </button>
            ))}
            {interval > 0 && (
              <button
                type="button"
                aria-label={playing ? "Pause" : "Play"}
                onClick={() => setPlaying((p) => !p)}
                className="ml-1 grid size-8 cursor-pointer place-items-center rounded-full"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  {playing ? (
                    <path d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" />
                  ) : (
                    <path d="M2.5 1.2v9.6L10.5 6z" />
                  )}
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
