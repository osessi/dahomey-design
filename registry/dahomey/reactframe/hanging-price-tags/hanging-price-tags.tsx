"use client";

/**
 * Hanging Price Tags, from ReactFrame (https://reactframe.com).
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

export type HangingTagsTheme = "dark" | "light";

export interface PriceTag {
  name: string;
  price: number;
  /** Small text beside the price, e.g. "/ mo". */
  period?: string;
  /** Fill of this tag while it is picked. */
  color?: string;
  /** Text on this tag while it is picked. */
  ink?: string;
  features: string[];
  cta?: string;
}

export interface HangingPriceTagsProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title" | "onSelect"
> {
  theme?: HangingTagsTheme;
  title?: string;
  subtitle?: string;
  tags?: PriceTag[];
  /** Index of the tag picked first. */
  defaultIndex?: number;
  currency?: string;
  /** How much the tags swing when the pointer brushes them. */
  swing?: number;
  /** Colour of the picked tag's string and pin. */
  accent?: string;
  onSelect?: (tag: PriceTag) => void;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    highlight:
      "inset 0 0 0 1px color-mix(in srgb, var(--foreground) 3%, transparent), inset 0 1px 0 color-mix(in srgb, var(--foreground) 4%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    rail: "var(--surface-3)",
    pin: "var(--muted-foreground)",
    string: "color-mix(in srgb, var(--foreground) 14%, transparent)",
    tag: "var(--surface-1)",
    picked: "var(--foreground)",
    pickedInk: "var(--background)",
    pickedSub: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    panel: "var(--surface-1)",
    check: "var(--foreground)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    shadow: "var(--foreground) 20%, transparent)",
    accent: "var(--brand-2)",
  },
  light: {
    bg: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    highlight: "inset 0 1px 0 rgba(255,255,255,0.8)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    rail: "var(--surface-3)",
    pin: "var(--muted-foreground)",
    string: "color-mix(in srgb, var(--foreground) 16%, transparent)",
    tag: "var(--background)",
    picked: "var(--foreground)",
    pickedInk: "var(--background)",
    pickedSub: "rgba(247,248,248,0.62)",
    panel: "var(--background)",
    check: "var(--foreground)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    shadow: "var(--foreground) 6%, transparent)",
    accent: "var(--brand-2)",
  },
};

const DEFAULT_TAGS: PriceTag[] = [
  {
    name: "Basic",
    price: 9,
    period: "/ mo",
    features: ["1 shop", "50 products", "Email receipts"],
  },
  {
    name: "Plus",
    price: 29,
    period: "/ mo",
    features: [
      "3 shops",
      "Unlimited products",
      "Discount codes",
      "Abandoned cart emails",
    ],
  },
  {
    name: "Pro",
    price: 79,
    period: "/ mo",
    features: [
      "10 shops",
      "Staff accounts",
      "Advanced reports",
      "Priority support",
    ],
  },
  {
    name: "Max",
    price: 199,
    period: "/ mo",
    features: [
      "Unlimited shops",
      "API access",
      "Custom checkout",
      "Dedicated manager",
    ],
  },
];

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

const STIFFNESS = 46;
const DAMPING = 1.9;

export function HangingPriceTags({
  theme: themeProp,
  title = "Pick a tag",
  subtitle = "Brush past them, they swing",
  tags = DEFAULT_TAGS,
  defaultIndex = 1,
  currency = "$",
  swing = 1,
  accent,
  onSelect,
  className,
  style,
  ...props
}: HangingPriceTagsProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const lead = accent ?? pal.accent;
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const swingRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const physics = React.useRef(tags.map(() => ({ a: 0, v: 0 })));
  const raf = React.useRef(0);
  const last = React.useRef({ x: 0, t: 0 });
  const loop = React.useRef<() => void>(() => {});
  const [index, setIndex] = React.useState(defaultIndex);
  const active = tags[index] ? index : 0;

  // Each tag is a damped pendulum. Angles go straight to the elements, so nothing re-renders while they swing.
  React.useEffect(() => {
    let prev = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.033, prev ? (now - prev) / 1000 : 1 / 60);
      prev = now;
      let moving = false;
      physics.current.forEach((p, i) => {
        p.v += (-STIFFNESS * p.a - DAMPING * p.v) * dt;
        p.a += p.v * dt;
        if (Math.abs(p.a) < 0.02 && Math.abs(p.v) < 0.05) {
          p.a = 0;
          p.v = 0;
        } else moving = true;
        const el = swingRefs.current[i];
        if (el) el.style.transform = `rotate(${p.a.toFixed(2)}deg)`;
      });
      if (moving) raf.current = requestAnimationFrame(frame);
      else {
        raf.current = 0;
        prev = 0;
      }
    };
    loop.current = () => {
      if (!raf.current) raf.current = requestAnimationFrame(frame);
    };
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, []);

  const push = React.useCallback(
    (i: number, amount: number) => {
      if (reduce) return;
      const p = physics.current[i];
      if (!p) return;
      p.v = Math.max(-150, Math.min(150, p.v + amount * swing));
      loop.current();
    },
    [reduce, swing],
  );

  // A little sway when the tags first come into view.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        tags.forEach((_, i) =>
          timers.push(
            window.setTimeout(() => push(i, i % 2 ? -46 : 46), i * 90),
          ),
        );
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [tags, push]);

  const onMove = (e: React.PointerEvent, i: number) => {
    const now = e.timeStamp;
    const dt = Math.max(8, now - last.current.t);
    const speed = ((e.clientX - last.current.x) / dt) * 16;
    last.current = { x: e.clientX, t: now };
    if (e.pointerType === "mouse")
      push(i, Math.max(-14, Math.min(14, speed * 1.6)));
  };
  const pick = (i: number) => {
    setIndex(i);
    push(i, i % 2 ? 60 : -60);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (index + dir + tags.length) % tags.length;
    pick(next);
    rootRef.current
      ?.querySelectorAll<HTMLElement>("[role=radio]")
      [next]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "w-full overflow-hidden rounded-xl px-4 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-8",
        className,
      )}
      style={{
        background: pal.bg,
        boxShadow: `inset 0 0 0 1px ${pal.border}`,
        color: pal.text,
        fontFamily:
          '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif',
        ...style,
      }}
      {...props}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="m-0 text-[24px] leading-[1.33] font-[510] tracking-[-0.012em]">
          {title}
        </h3>
        <p
          className="m-0 text-[13px] tracking-[-0.011em]"
          style={{ color: pal.sub }}
        >
          {subtitle}
        </p>
      </div>

      <div className="relative mt-6">
        <div
          aria-hidden="true"
          className="h-px"
          style={{ background: pal.rail }}
        />
        <div
          role="radiogroup"
          aria-label="Plans"
          onKeyDown={onKey}
          className="flex justify-around gap-1.5 sm:gap-3"
        >
          {tags.map((t, i) => {
            const on = i === index;
            return (
              <div
                key={t.name}
                className="min-w-0 flex-1"
                style={{ maxWidth: 170 }}
              >
                <div
                  ref={(el) => {
                    swingRefs.current[i] = el;
                  }}
                  className="flex origin-top flex-col items-center will-change-transform"
                >
                  <span
                    aria-hidden="true"
                    className="-mt-[3px] size-[5px] rounded-full transition-colors duration-300"
                    style={{ background: on ? lead : pal.pin }}
                  />
                  {/* The string's slot keeps its full height and the tag moves by transform, so picking one never resizes the card. */}
                  <span
                    aria-hidden="true"
                    className="relative z-10 -mb-3.5 block h-[60px] w-px"
                  >
                    <span
                      className="absolute inset-x-0 top-0 block transition-colors duration-300 motion-safe:transition-[height,background-color]"
                      style={{
                        height: on ? 60 : 38,
                        background: on ? lead : pal.string,
                      }}
                    />
                  </span>
                  <span
                    className="block w-full motion-safe:transition-transform motion-safe:duration-300"
                    style={{ transform: on ? "none" : "translateY(-22px)" }}
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`${t.name}, ${currency}${t.price} ${t.period ?? ""}`}
                      tabIndex={on ? 0 : -1}
                      onPointerMove={(e) => onMove(e, i)}
                      onClick={() => pick(i)}
                      className="relative block w-full cursor-pointer rounded-xl px-2 pt-7 pb-4 text-center outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2"
                      style={
                        {
                          "--tw-ring-color": lead,
                          "--tw-ring-offset-color": pal.bg,
                          background: on ? (t.color ?? pal.picked) : pal.tag,
                          color: on ? (t.ink ?? pal.pickedInk) : pal.text,
                          boxShadow: `inset 0 0 0 1px ${on ? "transparent" : pal.border}, ${on ? "0 0 0 0 transparent" : pal.highlight}, ${pal.shadow}`,
                        } as React.CSSProperties
                      }
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 left-1/2 size-2 -translate-x-1/2 rounded-full"
                        style={{
                          background: pal.bg,
                          boxShadow: `inset 0 0 0 1px ${on ? "transparent" : pal.border}`,
                        }}
                      />
                      <span
                        className="block text-[13px] font-[510] tracking-[-0.011em] transition-colors duration-200"
                        style={{ color: on ? pal.pickedSub : pal.sub }}
                      >
                        {t.name}
                      </span>
                      <span className="mt-1 block text-[26px] leading-none font-[510] tracking-[-0.022em] tabular-nums sm:text-[32px]">
                        {currency}
                        {t.price}
                      </span>
                      {t.period && (
                        <span
                          className="mt-1 block text-[12px] tracking-[-0.011em] transition-colors duration-200"
                          style={{ color: on ? pal.pickedSub : pal.faint }}
                        >
                          {t.period}
                        </span>
                      )}
                    </button>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Every plan's panel sits in the same grid cell, so the card stays as tall as the longest one. */}
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)]">
        {tags.map((t, i) => (
          <div
            key={t.name}
            className={cn(
              "col-start-1 row-start-1 flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5",
              i !== active && "invisible",
            )}
            style={{
              background: pal.panel,
              boxShadow: `inset 0 0 0 1px ${pal.border}, ${pal.highlight}`,
            }}
          >
            <ul className="m-0 grid list-none grid-cols-1 gap-x-7 gap-y-2 p-0 text-[13px] tracking-[-0.011em] sm:grid-cols-2">
              {t.features.map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-2"
                  style={{ color: pal.soft }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <circle cx="7" cy="7" r="7" fill={pal.check} />
                    <path
                      d="m4.2 7.2 1.9 1.9 3.7-4"
                      fill="none"
                      stroke={pal.panel}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onSelect?.(t)}
              className="h-10 shrink-0 cursor-pointer rounded-full px-5 text-[13px] font-[510] tracking-[-0.011em] transition-opacity hover:opacity-90"
              style={{ background: pal.btn, color: pal.btnText }}
            >
              {t.cta ?? `Choose ${t.name}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
