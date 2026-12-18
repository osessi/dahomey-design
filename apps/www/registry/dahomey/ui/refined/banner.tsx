"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { trialState, type TrialTone } from "@/components/dahomey/refined/refined-core";
import { ArrowRight, FOCUS, Mark, useMounted } from "@/components/dahomey/refined/refined-ui";

const noSubscribe = () => () => {};
/** Whether the visitor closed the banner stored under `key` (false on the server). */
function readClosed(key?: string): boolean {
  if (!key) return false;
  try {
    return window.localStorage.getItem(key) === "closed";
  } catch {
    return false; // storage blocked: the banner simply shows
  }
}

export type BannerTone = "neutral" | "accent" | "warning" | "danger";

const TONE: Record<BannerTone, string> = {
  neutral: "var(--foreground)",
  accent: "var(--primary)",
  warning: "var(--brand-2)",
  danger: "var(--destructive)",
};

/**
 * A full-width strip at the top of a site or an app: a short tag, one sentence, an action and a
 * close button. Tinted with its tone, a hairline under it, never a gradient. Once closed it stays
 * closed for the visitor when `storageKey` is set. `meter` adds a row of ticks (days of a trial,
 * seats used…), read out as a progress bar.
 */
export function Banner({
  tag,
  children,
  action,
  tone = "accent",
  meter,
  dismissible = true,
  storageKey,
  onDismiss,
  closeLabel = "Fermer l'annonce",
  label,
  className,
}: {
  /** A short word before the sentence: « Nouveau », « Essai », « Maintenance ». */
  tag?: string;
  children: React.ReactNode;
  action?: { label: string; href?: string; onClick?: () => void };
  tone?: BannerTone;
  /** Ticks under the sentence: `value` of `max` filled. */
  meter?: { value: number; max: number; label: string };
  dismissible?: boolean;
  /** Remembers the close in localStorage under this key. */
  storageKey?: string;
  onDismiss?: () => void;
  closeLabel?: string;
  /** The region's name; the tag by default. Give each banner on a page its own. */
  label?: string;
  className?: string;
}) {
  const [closedNow, setClosed] = React.useState(false);
  const closedBefore = React.useSyncExternalStore(noSubscribe, () => readClosed(storageKey), () => false);

  if (closedNow || closedBefore) return null;
  const color = TONE[tone];
  const ticks = meter ? Math.max(1, Math.min(60, Math.round(meter.max))) : 0;
  const filled = meter ? Math.max(0, Math.min(ticks, Math.round(meter.value))) : 0;

  const close = () => {
    setClosed(true);
    if (storageKey)
      try {
        window.localStorage.setItem(storageKey, "closed");
      } catch {
        /* ignore */
      }
    onDismiss?.();
  };

  const actionClass = cn(
    "group/act inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium text-foreground no-underline transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--banner-tone)_16%,transparent)] motion-reduce:transition-none",
    FOCUS,
  );

  return (
    <div
      role="region"
      aria-label={label ?? tag ?? "Annonce"}
      className={cn("@container relative w-full text-foreground", className)}
      style={
        {
          "--banner-tone": color,
          backgroundColor: `color-mix(in oklab, ${color} ${tone === "neutral" ? 5 : 9}%, var(--background))`,
          boxShadow: `inset 0 -1px 0 color-mix(in oklab, ${color} 22%, transparent)`,
        } as React.CSSProperties
      }
    >
      <div className="mx-auto flex min-h-11 max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-2 py-2 pr-2 pl-4 @2xl:flex-nowrap">
        <p className="flex min-w-0 flex-1 basis-[min(100%,420px)] items-center gap-2.5 text-[13px] leading-snug">
          {tag ? (
            <span
              className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] px-1.5 font-mono text-[10px] leading-5 font-medium tracking-[0.08em] uppercase"
              style={{ color: `color-mix(in oklab, ${color}, var(--foreground) 30%)`, backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)` }}
            >
              <Mark size={4} className="bg-current" />
              {tag}
            </span>
          ) : null}
          <span className="min-w-0">{children}</span>
        </p>
        {meter ? (
          <div role="progressbar" aria-label={meter.label} aria-valuemin={0} aria-valuemax={ticks} aria-valuenow={filled} className="order-last flex h-3 w-full items-center gap-[3px] @2xl:order-none @2xl:w-[180px] @2xl:shrink-0">
            {Array.from({ length: ticks }, (_, i) => (
              <span
                key={i}
                className="h-full flex-1 rounded-[1.5px]"
                style={{ backgroundColor: i < filled ? color : `color-mix(in oklab, ${color} 18%, transparent)` }}
              />
            ))}
          </div>
        ) : null}
        <div className="ml-auto flex items-center gap-1">
          {action ? (
            action.href ? (
              <a href={action.href} onClick={action.onClick} className={actionClass}>
                {action.label}
                <ArrowRight className="size-3 transition-transform duration-200 group-hover/act:translate-x-0.5 motion-reduce:transition-none" />
              </a>
            ) : (
              <button type="button" onClick={action.onClick} className={actionClass}>
                {action.label}
                <ArrowRight className="size-3 transition-transform duration-200 group-hover/act:translate-x-0.5 motion-reduce:transition-none" />
              </button>
            )
          ) : null}
          {dismissible ? (
            <button
              type="button"
              onClick={close}
              aria-label={closeLabel}
              className={cn("grid size-7 place-items-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--banner-tone)_16%,transparent)] hover:text-foreground motion-reduce:transition-none", FOCUS)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                <path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const TRIAL_TONE: Record<TrialTone, BannerTone> = { calm: "accent", soon: "warning", urgent: "danger", over: "danger" };

const TRIAL_TEXT = {
  fr: {
    tag: "Essai",
    left: (n: number) => `Il te reste ${n} jour${n > 1 ? "s" : ""} d'essai gratuit.`,
    over: "Ton essai gratuit est terminé. Abonne-toi pour continuer.",
    meter: (used: number, total: number) => `${used} jour${used > 1 ? "s" : ""} d'essai utilisé${used > 1 ? "s" : ""} sur ${total}`,
    upgrade: "Passer à l'offre payante",
    subscribe: "S'abonner",
  },
  en: {
    tag: "Trial",
    left: (n: number) => `${n} day${n > 1 ? "s" : ""} left in your free trial.`,
    over: "Your free trial has ended. Subscribe to carry on.",
    meter: (used: number, total: number) => `${used} of ${total} trial days used`,
    upgrade: "Upgrade",
    subscribe: "Subscribe",
  },
};

/**
 * The trial banner: days left, counted from the end date (a started day counts), a tick per day
 * of the trial, and a tone that tightens in the last week and the last three days.
 */
export function TrialBanner({ endsAt, totalDays = 14, now, href, locale = "fr", ...rest }: { endsAt: Date | string | number; totalDays?: number; /** The current time (tests, previews). */ now?: Date | number; href: string; locale?: "fr" | "en" } & Pick<React.ComponentProps<typeof Banner>, "storageKey" | "dismissible" | "className">) {
  const mounted = useMounted();
  const [tick, setTick] = React.useState(() => Date.now());
  React.useEffect(() => {
    if (now !== undefined) return;
    const id = window.setInterval(() => setTick(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, [now]);
  // Days depend on the visitor's clock: nothing renders on the server unless `now` is given.
  if (now === undefined && !mounted) return null;
  const clock = now === undefined ? tick : new Date(now).getTime();
  const t = TRIAL_TEXT[locale];
  const s = trialState(endsAt, clock, totalDays);
  const usedDays = s.total - Math.min(s.daysLeft, s.total);
  return (
    <Banner
      tag={t.tag}
      label={s.expired ? t.over : t.left(s.daysLeft)}
      tone={TRIAL_TONE[s.tone]}
      meter={{ value: usedDays, max: s.total, label: t.meter(usedDays, s.total) }}
      action={{ label: s.expired ? t.subscribe : t.upgrade, href }}
      dismissible={!s.expired && rest.dismissible !== false}
      storageKey={rest.storageKey}
      className={rest.className}
    >
      {s.expired ? t.over : t.left(s.daysLeft)}
    </Banner>
  );
}
