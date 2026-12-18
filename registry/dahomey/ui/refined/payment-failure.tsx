"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { dunningState, money, shortDate, type Locale, type RetryAttempt } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";

const TEXT = {
  fr: {
    title: (d: string) => `Le paiement du ${d} n'est pas passé`,
    lead: (a: string, plan: string) => `${a} pour ${plan}. Rien n'est perdu : ton espace reste ouvert pendant que tu règles le moyen de paiement.`,
    reason: "Motif de la banque",
    card: "Carte",
    expires: "expire",
    attempts: "Tentatives",
    attempt: (n: number) => `Tentative ${n}`,
    failed: "Refusée",
    pending: "Prévue",
    paid: "Acceptée",
    suspend: "Suspension",
    left: (n: number) => (n > 1 ? `dans ${n} jours` : n === 1 ? "demain" : "aujourd'hui"),
    update: "Changer de carte",
    retry: "Réessayer maintenant",
    retrying: "Nouvelle tentative…",
    retryFailed: "La banque refuse encore. Change de carte ou réessaie plus tard.",
    done: "Paiement accepté. Merci, tout est en ordre.",
  },
  en: {
    title: (d: string) => `Your payment of ${d} did not go through`,
    lead: (a: string, plan: string) => `${a} for ${plan}. Nothing is lost: your space stays open while you sort out the payment method.`,
    reason: "Bank's reason",
    card: "Card",
    expires: "expires",
    attempts: "Attempts",
    attempt: (n: number) => `Attempt ${n}`,
    failed: "Declined",
    pending: "Scheduled",
    paid: "Accepted",
    suspend: "Suspension",
    left: (n: number) => (n > 1 ? `in ${n} days` : n === 1 ? "tomorrow" : "today"),
    update: "Change card",
    retry: "Retry now",
    retrying: "Retrying…",
    retryFailed: "The bank still declines. Change card or try again later.",
    done: "Payment accepted. Thank you, all is in order.",
  },
};

/**
 * What a customer sees when a subscription payment fails: which payment, for what, the bank's
 * reason in plain words, the card on file, the retries already made and the next one on a short
 * rail that ends at the suspension date, and two actions: change card, or retry now (which shows
 * its progress, then the rosette or the refusal). Neutral surface, a single mark in the
 * destructive colour: a problem to solve, not an alarm.
 */
export function PaymentFailure({
  amount,
  currency = "EUR",
  plan,
  failedAt,
  reason,
  card,
  attempts,
  suspendAt,
  now = Date.now(),
  onRetry,
  onUpdateCard,
  locale = "fr",
  className,
}: {
  /** Minor units. */
  amount: number;
  currency?: string;
  /** What it pays for: « l'offre Équipe (5 places) ». */
  plan: string;
  failedAt: string;
  /** The bank's reason, in plain words: « carte expirée ». */
  reason: string;
  card?: { brand: string; last4: string; expires: string };
  attempts: RetryAttempt[];
  suspendAt: string;
  now?: Date | number;
  /** Retries the payment; resolve true when it went through. */
  onRetry?: () => Promise<boolean>;
  onUpdateCard?: () => void;
  locale?: Locale;
  className?: string;
}) {
  const t = TEXT[locale];
  const ids = React.useId();
  const [phase, setPhase] = React.useState<"idle" | "busy" | "declined" | "paid">("idle");
  const state = dunningState(attempts, suspendAt, now);
  const paid = phase === "paid" || state.paid;

  const retry = async () => {
    if (!onRetry || phase === "busy") return;
    setPhase("busy");
    try {
      setPhase((await onRetry()) ? "paid" : "declined");
    } catch {
      setPhase("declined");
    }
  };

  const steps = [...state.attempts.map((a, i) => ({ key: a.at + i, label: t.attempt(i + 1), at: a.at, result: a.result })), { key: "suspend", label: t.suspend, at: suspendAt, result: "end" as const }];

  return (
    <section aria-labelledby={`${ids}-h`} className={cn("@container relative grid gap-5 rounded-xl bg-[var(--surface-1,var(--card))] p-5 text-foreground @[36rem]:p-6", className)}>
      <div className="flex items-start gap-3">
        {paid ? (
          <Rosette size={22} className="mt-0.5" />
        ) : (
          <span aria-hidden="true" className="mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full bg-destructive">
            <svg viewBox="0 0 16 16" className="size-3">
              <path d="M8 4v5" stroke="var(--background)" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="8" cy="12" r="1.2" fill="var(--background)" />
            </svg>
          </span>
        )}
        <div className="grid gap-1.5">
          <h3 id={`${ids}-h`} className="text-[17px] leading-snug font-semibold tracking-[-0.02em]">
            {paid ? t.done : t.title(shortDate(failedAt, locale))}
          </h3>
          {!paid ? <p className="text-[14px] leading-relaxed text-muted-foreground">{t.lead(money(amount, currency, locale), plan)}</p> : null}
        </div>
      </div>

      {!paid ? (
        <>
          <dl className="grid gap-px overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)] @[30rem]:grid-cols-2">
            <div className="grid gap-0.5 bg-background px-4 py-3">
              <dt className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.reason}</dt>
              <dd className="text-[14px] first-letter:uppercase">{reason}</dd>
            </div>
            {card ? (
              <div className="grid gap-0.5 bg-background px-4 py-3">
                <dt className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.card}</dt>
                <dd className="flex items-baseline gap-2 text-[14px]">
                  {card.brand} <span className="font-mono tabular-nums">•••• {card.last4}</span>
                  <span className="font-mono text-[11.5px] text-muted-foreground">
                    {t.expires} {card.expires}
                  </span>
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="grid gap-2">
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.attempts}</p>
            <ol className="grid gap-0 @[36rem]:grid-flow-col @[36rem]:auto-cols-fr">
              {steps.map((s, i) => {
                const last = i === steps.length - 1;
                const mark =
                  s.result === "failed" ? "bg-destructive" : s.result === "paid" ? "bg-primary" : s.result === "end" ? "bg-foreground" : "bg-background shadow-[inset_0_0_0_1.5px_var(--foreground)]";
                const status = s.result === "failed" ? t.failed : s.result === "pending" ? t.pending : s.result === "paid" ? t.paid : t.left(state.daysLeft);
                return (
                  <li key={s.key} className="relative grid grid-cols-[16px_minmax(0,1fr)] gap-x-3 pb-3 @[36rem]:grid-cols-1 @[36rem]:gap-y-2 @[36rem]:pr-3 @[36rem]:pb-0">
                    {!last ? (
                      <span aria-hidden="true" className="absolute top-3.5 bottom-0 left-[7.5px] w-px bg-[color-mix(in_srgb,var(--foreground)_16%,transparent)] @[36rem]:top-[7.5px] @[36rem]:right-0 @[36rem]:bottom-auto @[36rem]:left-4 @[36rem]:h-px @[36rem]:w-auto" />
                    ) : null}
                    <span aria-hidden="true" className={cn("relative mt-0.5 size-[9px] translate-x-[3.5px] rotate-45 @[36rem]:mt-[3px] @[36rem]:translate-x-0", mark)} />
                    <span className="grid gap-0.5">
                      <span className="text-[13px] font-medium">{s.label}</span>
                      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{shortDate(s.at, locale)}</span>
                      <span className={cn("text-[12px]", s.result === "failed" ? "text-destructive" : s.result === "end" ? "text-foreground" : "text-muted-foreground")}>{status}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </>
      ) : null}

      {!paid ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-4">
          <button type="button" onClick={onUpdateCard} className={cn("h-10 rounded-lg bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:opacity-90", FOCUS)}>
            {t.update}
          </button>
          <button
            type="button"
            onClick={retry}
            disabled={phase === "busy"}
            aria-busy={phase === "busy"}
            className={cn("flex h-10 items-center gap-2 rounded-lg bg-[var(--surface-2,var(--muted))] px-4 text-[13.5px] font-medium hover:bg-[var(--surface-3,var(--muted))] disabled:opacity-70", FOCUS)}
          >
            {phase === "busy" ? <span aria-hidden="true" className="size-3.5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" /> : null}
            {phase === "busy" ? t.retrying : t.retry}
          </button>
        </div>
      ) : null}
      <p role="status" className={cn("text-[13px]", phase === "declined" ? "text-destructive" : "sr-only")}>
        {phase === "declined" ? t.retryFailed : phase === "paid" ? t.done : ""}
      </p>
    </section>
  );
}
