"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { tierProgress, type Tier } from "@/components/dahomey/refined/kit-core";
import { CornerTicks, Rosette, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type LoyaltyReward = { label: string; detail?: string; unlocked?: boolean };

const TEXT = {
  fr: {
    points: "points",
    tier: "Palier",
    to: (n: string, name: string) => `Encore ${n} points pour ${name}`,
    top: "Palier le plus haut atteint",
    stamps: (n: number, of: number) => `${n} tampons sur ${of}`,
    stampsHint: (left: number, reward: string) => (left > 0 ? `Encore ${left} pour ${reward}` : `${reward} à récupérer`),
    rewards: "Avantages",
    locked: "à débloquer",
    member: "Membre depuis",
  },
  en: {
    points: "points",
    tier: "Tier",
    to: (n: string, name: string) => `${n} more points for ${name}`,
    top: "Top tier reached",
    stamps: (n: number, of: number) => `${n} stamps of ${of}`,
    stampsHint: (left: number, reward: string) => (left > 0 ? `${left} more for ${reward}` : `${reward} ready to claim`),
    rewards: "Perks",
    locked: "locked",
    member: "Member since",
  },
};

/**
 * A loyalty card: the member, their tier and points, the way to the next tier as a ruled bar
 * with every tier marked, a stamp row (every n-th order is free, say) and the perks, unlocked
 * or not. The bar and the new stamps fill once when the card comes into view; still under
 * prefers-reduced-motion.
 */
export function LoyaltyCard({
  member,
  since,
  points,
  tiers,
  stamps,
  stampsGoal = 10,
  stampReward,
  rewards = [],
  locale = "fr",
  className,
}: {
  member: string;
  since?: string;
  points: number;
  tiers: Tier[];
  /** Stamps collected on the current card. */
  stamps?: number;
  stampsGoal?: number;
  /** What a full card gives: « un café offert ». */
  stampReward?: string;
  rewards?: LoyaltyReward[];
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const n = (v: number) => v.toLocaleString(locale === "fr" ? "fr-FR" : "en-GB");
  const p = tierProgress(points, tiers);
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useOnScreen(ref, 0.3);
  const reduced = useReducedMotionPref();
  const [shown, setShown] = React.useState(false);
  // Once seen, stays filled (adjusted during render).
  if (seen && !shown) setShown(true);
  const fill = reduced || shown;
  const sorted = [...tiers].sort((a, b) => a.from - b.from);
  const max = sorted[sorted.length - 1]?.from || 1;
  const overall = Math.min(1, points / max);

  return (
    <div
      ref={ref}
      className={cn(
        "relative w-full max-w-[420px] bg-[var(--surface-1,var(--card))] text-foreground shadow-[0_20px_44px_-28px_rgb(0_0_0/0.55),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]",
        className,
      )}
    >
      <CornerTicks size={7} inset={-4} />
      <div className="flex items-start justify-between gap-4 p-5 pb-4">
        <div className="min-w-0">
          <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
            {t.tier} {p.index + 1} · {p.current.name}
          </p>
          <p className="mt-1 truncate text-[16px] font-semibold tracking-[-0.01em]">{member}</p>
          {since ? (
            <p className="text-[12px] text-muted-foreground">
              {t.member} {since}
            </p>
          ) : null}
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{n(points)}</span>
          <span className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{t.points}</span>
        </p>
      </div>

      <div className="px-5">
        <div
          role="meter"
          aria-label={t.points}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={Math.min(points, max)}
          aria-valuetext={p.next ? t.to(n(p.missing), p.next.name) : t.top}
          className="relative h-5"
        >
          <div className="absolute inset-x-0 top-2 h-1 rounded-full bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]" />
          <div
            className="absolute top-2 left-0 h-1 rounded-full bg-primary transition-[width] duration-[1200ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
            style={{ width: `${(fill ? overall : 0) * 100}%` }}
          />
          {sorted.map((tier, i) => {
            const reached = points >= tier.from;
            return (
              <span
                key={tier.name}
                aria-hidden="true"
                className={cn(
                  "absolute top-[5px] size-2.5 -translate-x-1/2 rotate-45",
                  reached ? "bg-primary" : "bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--foreground)_30%,transparent)]",
                )}
                style={{ left: `${(tier.from / max) * 100}%`, marginLeft: i === 0 ? 5 : i === sorted.length - 1 ? -5 : 0 }}
              />
            );
          })}
        </div>
        <div aria-hidden="true" className="relative mt-1 h-3.5 font-mono text-[10px] text-muted-foreground uppercase">
          {sorted.map((tier, i) => (
            <span
              key={tier.name}
              className={cn("absolute top-0 whitespace-nowrap", points >= tier.from && "text-foreground")}
              style={{ left: `${(tier.from / max) * 100}%`, transform: i === 0 ? undefined : i === sorted.length - 1 ? "translateX(-100%)" : "translateX(-50%)" }}
            >
              {tier.name}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[12.5px] text-muted-foreground">{p.next ? t.to(n(p.missing), p.next.name) : t.top}</p>
      </div>

      {stamps !== undefined ? (
        <div className="mx-5 mt-4 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-4">
          <p className="sr-only">
            {t.stamps(Math.min(stamps, stampsGoal), stampsGoal)}. {stampReward ? t.stampsHint(stampsGoal - Math.min(stamps, stampsGoal), stampReward) : ""}
          </p>
          <div aria-hidden="true" className="grid max-w-[320px] grid-cols-10 gap-1.5">
            {Array.from({ length: stampsGoal }, (_, i) => {
              const on = i < stamps;
              const last = i === stampsGoal - 1;
              return (
                <span
                  key={i}
                  className={cn(
                    "grid aspect-square place-items-center rounded-full transition-[background-color,transform] duration-300 motion-reduce:transition-none",
                    on ? "bg-primary" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_22%,transparent)]",
                    on && !fill && "scale-50 opacity-0",
                  )}
                  style={{ transitionDelay: fill && !reduced ? `${200 + i * 60}ms` : undefined }}
                >
                  {!last && on ? <span className="size-1.5 rotate-45 bg-primary-foreground" /> : null}
                  {last ? (
                    on ? (
                      <Rosette size={14} color="var(--primary-foreground)" className="[&_path:last-child]:stroke-[var(--primary)]" />
                    ) : (
                      <span className="size-1.5 rotate-45 shadow-[inset_0_0_0_1px_currentColor] text-muted-foreground" />
                    )
                  ) : null}
                </span>
              );
            })}
          </div>
          {stampReward ? <p className="mt-2 text-[12.5px] text-muted-foreground">{t.stampsHint(stampsGoal - Math.min(stamps, stampsGoal), stampReward)}</p> : null}
        </div>
      ) : null}

      {rewards.length ? (
        <div className="mx-5 mt-4 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-3 pb-5">
          <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{t.rewards}</p>
          <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2">
            {rewards.map((r) => (
              <li key={r.label} className={cn("flex items-start gap-2.5 text-[13px]", !r.unlocked && "text-muted-foreground")}>
                {r.unlocked ? (
                  <Rosette size={15} className="mt-0.5" />
                ) : (
                  <span aria-hidden="true" className="mt-[5px] ml-[3px] mr-[2px] size-2 shrink-0 rotate-45 shadow-[inset_0_0_0_1.2px_currentColor]" />
                )}
                <span className="min-w-0 flex-1">
                  <span className={cn(r.unlocked && "font-medium")}>{r.label}</span>
                  {r.detail ? <span className="block text-[12px] text-muted-foreground">{r.detail}</span> : null}
                </span>
                {!r.unlocked ? <span className="shrink-0 font-mono text-[10px] tracking-[0.08em] uppercase">{t.locked}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="h-5" />
      )}
    </div>
  );
}
