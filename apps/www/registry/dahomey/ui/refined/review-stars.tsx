"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ratingStats } from "@/components/dahomey/refined/kit-core";
import { FOCUS, Initials, Rosette } from "@/components/dahomey/refined/refined-ui";

const STAR = "M8 1.6l1.9 4.1 4.5.5-3.4 3 1 4.4L8 11.3 4 13.6l1-4.4-3.4-3 4.5-.5z";

const TEXT = {
  fr: {
    rate: "Ta note",
    stars: (n: number) => `${n} étoile${n > 1 ? "s" : ""}`,
    outOf: (v: string) => `${v} sur 5`,
    reviews: (n: number) => `${n} avis`,
    filter: "Filtrer les avis par note",
    all: "Tous les avis",
    verified: "Achat vérifié",
    helpful: "Utile",
    helpfulCount: (n: number) => `Utile (${n})`,
    reply: "Réponse de l'équipe",
    empty: "Aucun avis avec cette note.",
  },
  en: {
    rate: "Your rating",
    stars: (n: number) => `${n} star${n > 1 ? "s" : ""}`,
    outOf: (v: string) => `${v} out of 5`,
    reviews: (n: number) => `${n} review${n > 1 ? "s" : ""}`,
    filter: "Filter reviews by rating",
    all: "All reviews",
    verified: "Verified purchase",
    helpful: "Helpful",
    helpfulCount: (n: number) => `Helpful (${n})`,
    reply: "Reply from the team",
    empty: "No review with this rating.",
  },
};

/** Five stars filled to a value (fractions allowed), for display; named by its value. */
export function Stars({ value, size = 14, locale = "fr", className }: { value: number; size?: number; locale?: "fr" | "en"; className?: string }) {
  const v = Math.max(0, Math.min(5, value));
  return (
    <span role="img" aria-label={TEXT[locale].outOf(v.toLocaleString(locale === "fr" ? "fr-FR" : "en-GB"))} className={cn("inline-flex gap-[2px]", className)}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, v - i));
        return (
          <svg key={i} viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
            <path d={STAR} fill="color-mix(in srgb, var(--foreground) 14%, transparent)" />
            {fill > 0 ? <path d={STAR} fill="var(--primary)" style={{ clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }} /> : null}
          </svg>
        );
      })}
    </span>
  );
}

/**
 * A star rating to give: five radio buttons in one group (arrows move and choose, like any radio
 * group), a preview under the pointer, a word for each value.
 */
export function StarRating({
  value,
  defaultValue = 0,
  onValueChange,
  labels,
  size = 28,
  locale = "fr",
  className,
}: {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** A word per value, 1 to 5: « Décevant » … « Excellent ». */
  labels?: [string, string, string, string, string];
  size?: number;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const [inner, setInner] = React.useState(defaultValue);
  const current = value ?? inner;
  const [preview, setPreview] = React.useState(0);
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const set = (v: number) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };
  const shown = preview || current;
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const focused = refs.current.findIndex((el) => el === document.activeElement) + 1;
    const next = Math.min(5, Math.max(1, (current || focused || (step > 0 ? 0 : 6)) + step));
    set(next);
    refs.current[next - 1]?.focus();
  };
  return (
    <div className={cn("inline-flex flex-col gap-1.5", className)}>
      <div role="radiogroup" aria-label={t.rate} className="flex gap-0.5" onPointerLeave={() => setPreview(0)} onKeyDown={onKey}>
        {[1, 2, 3, 4, 5].map((n) => {
          const on = n <= shown;
          return (
            <button
              key={n}
              ref={(el) => {
                refs.current[n - 1] = el;
              }}
              type="button"
              role="radio"
              aria-checked={current === n}
              aria-label={labels ? `${t.stars(n)}, ${labels[n - 1]}` : t.stars(n)}
              tabIndex={current === n || (current === 0 && n === 1) ? 0 : -1}
              onClick={() => set(n)}
              onPointerEnter={() => setPreview(n)}
              className={cn("rounded-md p-0.5 transition-transform active:scale-90 motion-reduce:transition-none", FOCUS)}
            >
              <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
                <path
                  d={STAR}
                  fill={on ? "var(--primary)" : "transparent"}
                  stroke={on ? "var(--primary)" : "color-mix(in srgb, var(--foreground) 32%, transparent)"}
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                  style={{
                    opacity: preview && n <= preview && n > current ? 0.55 : 1,
                  }}
                />
              </svg>
            </button>
          );
        })}
      </div>
      {labels ? <span className="h-4 font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">{shown ? labels[shown - 1] : ""}</span> : null}
    </div>
  );
}

export type Review = {
  id: string;
  author: string;
  rating: number;
  /** ISO date. */
  date: string;
  title?: string;
  text: string;
  verified?: boolean;
  helpful?: number;
  reply?: string;
};

/**
 * Reviews with their summary: the average, the stars, the count, then one bar per rating that
 * filters the list (a toggle button each). Each review shows its stars, author, date, an
 * optional verified mark, its text, a « helpful » toggle with its count and the team's reply.
 */
export function ReviewList({ reviews, locale = "fr", className }: { reviews: Review[]; locale?: "fr" | "en"; className?: string }) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const stats = ratingStats(reviews.map((r) => r.rating));
  const [filter, setFilter] = React.useState<number | null>(null);
  const [voted, setVoted] = React.useState<Set<string>>(new Set());
  const shown = reviews.filter((r) => filter === null || Math.round(r.rating) === filter);
  const most = Math.max(1, ...stats.distribution);

  return (
    <div className={cn("@container", className)}>
      <div className="grid gap-8 text-foreground @xl:grid-cols-[210px_minmax(0,1fr)]">
        <div className="grid content-start gap-4">
          <div>
            <p className="text-[44px] leading-none font-semibold tracking-[-0.04em] tabular-nums">{stats.average.toLocaleString(tag, { minimumFractionDigits: 1 })}</p>
            <Stars value={stats.average} size={16} locale={locale} className="mt-2" />
            <p className="mt-1 text-[12.5px] text-muted-foreground">{t.reviews(stats.count)}</p>
          </div>
          <div role="group" aria-label={t.filter} className="grid gap-1">
            {[5, 4, 3, 2, 1].map((s, i) => {
              const count = stats.distribution[i];
              const on = filter === s;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  disabled={count === 0}
                  onClick={() => setFilter(on ? null : s)}
                  className={cn(
                    "grid grid-cols-[28px_minmax(0,1fr)_28px] items-center gap-2 rounded-md px-1.5 py-1 text-[12px] hover:bg-[var(--surface-2,var(--muted))] disabled:cursor-default disabled:opacity-45 disabled:hover:bg-transparent",
                    on && "bg-[var(--surface-2,var(--muted))]",
                    FOCUS,
                  )}
                >
                  <span className="flex items-center gap-1 font-mono tabular-nums">
                    {s}
                    <svg viewBox="0 0 16 16" className="size-2.5" aria-hidden="true">
                      <path d={STAR} fill="currentColor" />
                    </svg>
                    <span className="sr-only">{t.stars(s)}</span>
                  </span>
                  <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${(count / most) * 100}%` }} />
                  </span>
                  <span className="text-right font-mono text-muted-foreground tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
          {filter !== null ? (
            <button
              type="button"
              onClick={() => setFilter(null)}
              className={cn("justify-self-start rounded-md px-1.5 py-0.5 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase hover:text-foreground", FOCUS)}
            >
              {t.all}
            </button>
          ) : null}
        </div>
        <ul className="grid grid-cols-[minmax(0,1fr)] content-start divide-y divide-[color-mix(in_srgb,var(--foreground)_9%,transparent)]">
          {shown.length === 0 ? <li className="py-6 text-[13px] text-muted-foreground">{t.empty}</li> : null}
          {shown.map((r) => {
            const mine = voted.has(r.id);
            const helpful = (r.helpful ?? 0) + (mine ? 1 : 0);
            return (
              <li key={r.id} className="grid gap-2.5 py-5 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars value={r.rating} size={13} locale={locale} />
                  {r.title ? <span className="text-[14px] font-semibold tracking-[-0.01em]">{r.title}</span> : null}
                </div>
                <p className="text-[13.5px] leading-relaxed text-pretty">{r.text}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-muted-foreground">
                  <Initials name={r.author} size={22} />
                  <span className="font-medium text-foreground">{r.author}</span>
                  <time dateTime={r.date} className="font-mono text-[11px]">
                    {new Date(r.date).toLocaleDateString(tag, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </time>
                  {r.verified ? (
                    <span className="flex items-center gap-1">
                      <Rosette size={12} />
                      {t.verified}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    aria-pressed={mine}
                    onClick={() =>
                      setVoted((v) => {
                        const next = new Set(v);
                        if (next.has(r.id)) next.delete(r.id);
                        else next.add(r.id);
                        return next;
                      })
                    }
                    className={cn(
                      "ml-auto h-7 rounded-md px-2.5 text-[12px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] hover:text-foreground",
                      mine && "text-foreground shadow-[inset_0_0_0_1.5px_var(--primary)]",
                      FOCUS,
                    )}
                  >
                    {helpful ? t.helpfulCount(helpful) : t.helpful}
                  </button>
                </div>
                {r.reply ? (
                  <div className="ml-4 border-l border-[color-mix(in_srgb,var(--foreground)_14%,transparent)] pl-3.5">
                    <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{t.reply}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{r.reply}</p>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
