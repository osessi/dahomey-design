"use client";

/**
 * Testimonials, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { motion } from "motion/react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Marquee } from "../ui/marquee";

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb: () => void) => {
  const m = window.matchMedia(REDUCE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** Reduced-motion preference that is false on the server and during hydration, so the first render matches. */
function useReducedMotionSafe() {
  return React.useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);
}

export interface Testimonial {
  quote: string;
  name: string;
  /** Social handle, shown under the name, e.g. "@mira.okounde". */
  handle: string;
  /** Optional role or company shown after the handle. */
  role?: string;
  /** 1–5; renders a star row when set. */
  rating?: number;
}

export interface TestimonialsWallProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  testimonials?: Testimonial[];
  /** Two opposing marquee rows, or a static masonry wall that staggers in. */
  variant?: "marquee" | "masonry";
  /** Seconds per marquee loop. */
  duration?: number;
  className?: string;
}

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  { quote: "We replaced three hand-rolled animation helpers with Lagune in an afternoon. The springs just feel right.", name: "Mira Okoundé", handle: "@mira.okounde", role: "Design engineer, Ganvié", rating: 5 },
  { quote: "The pricing block converted better than our old page on day one. The rolling numbers make people play with the slider.", name: "Josué Wabi", handle: "@josue.wabi", role: "Founder, Lagunaire", rating: 5 },
  { quote: "Keyboard support is not an afterthought here. Our accessibility audit came back with nothing to fix.", name: "Pélagie Raïmi", handle: "@pelagie.design", role: "Accessibility lead", rating: 5 },
  { quote: "Copy-paste means I can actually read and change the code. No black-box package to fight.", name: "Léon Mahougnon", handle: "@leon.m", role: "Staff engineer, Kétou", rating: 5 },
  { quote: "Our docs finally feel alive. The marquee and the reveal text did more than any rebrand.", name: "Hanna Sagbo", handle: "@hanna.sagbo", role: "DevRel, Quillfire", rating: 4 },
  { quote: "Tokens map one to one to our design system, so dark mode shipped the same day as light.", name: "Adé Bankolé", handle: "@ade.bankole", role: "Product designer", rating: 5 },
  { quote: "The notification stack is the most-copied thing in our internal component library. Everyone wants the swipe.", name: "Clara Noudjo", handle: "@clara.noudjo", role: "Frontend, Mono", rating: 5 },
  { quote: "Reduced motion is respected everywhere. That alone saved us a sprint.", name: "Samuel Wologuèdè", handle: "@samuel.w", role: "Engineering manager", rating: 5 },
];

const AVATAR_TONES = ["bg-primary/12 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]", "bg-brand-2/12 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]", "bg-surface-2 text-foreground ring-1 ring-inset ring-border"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function QuoteCard({ t, index, className }: { t: Testimonial; index: number; className?: string }) {
  return (
    <figure className={cn("flex flex-col gap-4 rounded-lg border border-border bg-surface-1 p-5 transition-colors duration-200 hover:border-foreground/30", className)}>
      {t.rating !== undefined && (
        <div className="flex gap-0.5 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" role="img" aria-label={`Rated ${t.rating} out of 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} aria-hidden className={cn("size-3.5", i < (t.rating ?? 0) ? "fill-current" : "text-muted-foreground/50")} />
          ))}
        </div>
      )}
      <blockquote className="text-[14.5px] leading-[23px] text-foreground">&ldquo;{t.quote}&rdquo;</blockquote>
      <figcaption className="mt-auto flex items-center gap-3">
        <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-semibold", AVATAR_TONES[index % AVATAR_TONES.length])}>
          {initials(t.name)}
        </span>
        <span className="grid min-w-0">
          <span className="truncate text-sm font-semibold text-foreground">{t.name}</span>
          <span className="truncate text-[12.5px] text-muted-foreground">
            {t.handle}
            {t.role ? ` · ${t.role}` : ""}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

/** Wall of quote cards: two marquee rows drifting in opposite directions, or a masonry grid whose cards stagger up into view. */
export function TestimonialsWall({
  eyebrow = "Loved by builders",
  heading = "Teams ship calmer interfaces with Lagune",
  subheading = "Thousands of developers use our components in dashboards, docs and storefronts.",
  testimonials = DEFAULT_TESTIMONIALS,
  variant = "marquee",
  duration = 48,
  className,
}: TestimonialsWallProps) {
  const reduce = useReducedMotionSafe();
  const half = Math.ceil(testimonials.length / 2);
  const rows = [testimonials.slice(0, half), testimonials.slice(half)];

  return (
    <section className={cn("@container w-full overflow-hidden py-16 sm:py-24", className)}>
      <header className="mx-auto mb-12 grid max-w-2xl gap-3 px-4 text-center @xl:px-6">
        {eyebrow && <span className="text-[13px] font-semibold uppercase tracking-[1px] text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]">{eyebrow}</span>}
        <h2 className="text-balance font-sans text-3xl font-semibold tracking-[-0.8px] text-foreground @xl:text-[40px] @xl:leading-[1.1]">{heading}</h2>
        {subheading && <p className="text-balance text-base leading-7 text-muted-foreground">{subheading}</p>}
      </header>

      {variant === "marquee" ? (
        <div className="grid gap-4">
          {rows.map((row, r) =>
            row.length ? (
              <Marquee key={r} reverse={r === 1} duration={duration + r * 6}>
                {row.map((t, i) => (
                  <QuoteCard key={t.handle + i} t={t} index={i + r * half} className="w-[300px] shrink-0 @xl:w-[340px]" />
                ))}
              </Marquee>
            ) : null,
          )}
        </div>
      ) : (
        <div className="mx-auto max-w-6xl columns-1 gap-4 px-4 @xl:columns-2 @xl:px-6 @4xl:columns-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.handle + i}
              className="mb-4 break-inside-avoid"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ type: "spring", stiffness: 260, damping: 30, delay: (i % 3) * 0.08 }}
            >
              <QuoteCard t={t} index={i} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
