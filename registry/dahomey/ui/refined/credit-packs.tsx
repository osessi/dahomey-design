"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { packSaving } from "@/components/dahomey/refined/kit-core";
import { formatMoney } from "@/components/dahomey/refined/refined-core";
import { CornerTicks, FOCUS } from "@/components/dahomey/refined/refined-ui";

export type CreditPack = { id: string; credits: number; price: number; tag?: string };

const TEXT = {
  fr: {
    balance: "Solde",
    of: (n: string) => `sur ${n} ce mois-ci`,
    used: "Crédits utilisés",
    left: (n: string) => `${n} restants`,
    resets: (d: string) => `Remis à zéro le ${d}`,
    packs: "Recharges",
    credits: "crédits",
    per: (p: string) => `${p} les 100`,
    save: (n: number) => `−${n} %`,
    auto: "Recharge automatique",
    autoHelp: (n: string) => `Quand le solde passe sous ${n} crédits, la recharge choisie est achetée.`,
    threshold: "Seuil",
    buy: (c: string, p: string) => `Acheter ${c} crédits · ${p}`,
  },
  en: {
    balance: "Balance",
    of: (n: string) => `of ${n} this month`,
    used: "Credits used",
    left: (n: string) => `${n} left`,
    resets: (d: string) => `Resets on ${d}`,
    packs: "Top-ups",
    credits: "credits",
    per: (p: string) => `${p} per 100`,
    save: (n: number) => `−${n}%`,
    auto: "Auto top-up",
    autoHelp: (n: string) => `When the balance drops below ${n} credits, the chosen top-up is bought.`,
    threshold: "Threshold",
    buy: (c: string, p: string) => `Buy ${c} credits · ${p}`,
  },
};

/**
 * Usage credits: the month's balance as a ruled gauge (used, left, when it resets), then the
 * top-up packs as one radio group with their price per hundred and the saving against the
 * smallest pack, an automatic top-up switch with its threshold, and the buy button that says
 * exactly what will be charged.
 */
export function CreditPacks({
  used,
  allowance,
  resetsOn,
  packs,
  defaultPack,
  autoTopUp = false,
  thresholds = [50, 100, 250],
  currency = "EUR",
  locale = "fr",
  onBuy,
  onAutoChange,
  className,
}: {
  used: number;
  allowance: number;
  resetsOn: Date | string;
  packs: CreditPack[];
  defaultPack?: string;
  autoTopUp?: boolean;
  thresholds?: number[];
  currency?: string;
  locale?: "fr" | "en";
  onBuy?: (pack: CreditPack) => void;
  onAutoChange?: (on: boolean, threshold: number) => void;
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const n = (v: number) => v.toLocaleString(tag);
  const money = (minor: number) => formatMoney(minor, currency, tag);
  const [chosen, setChosen] = React.useState(defaultPack ?? packs[Math.min(1, packs.length - 1)]?.id);
  const [auto, setAuto] = React.useState(autoTopUp);
  const [threshold, setThreshold] = React.useState(thresholds[1] ?? thresholds[0] ?? 100);
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const id = React.useId();
  const pack = packs.find((p) => p.id === chosen) ?? packs[0];
  const left = Math.max(0, allowance - used);
  const share = Math.min(1, used / Math.max(1, allowance));
  const low = left <= threshold;
  const date = new Date(resetsOn).toLocaleDateString(tag, { day: "numeric", month: "long" });

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + packs.length) % packs.length;
    setChosen(packs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div className={cn("grid gap-5 text-foreground", className)}>
      <section aria-labelledby={`${id}-b`} className="grid gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 id={`${id}-b`} className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
            {t.balance}
          </h3>
          <span className="font-mono text-[11px] text-muted-foreground">{t.resets(date)}</span>
        </div>
        <p className="flex items-baseline gap-2">
          <span className={cn("text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums", low && "text-destructive")}>{n(left)}</span>
          <span className="text-[13px] text-muted-foreground">{t.of(n(allowance))}</span>
        </p>
        <div role="meter" aria-label={t.used} aria-valuemin={0} aria-valuemax={allowance} aria-valuenow={Math.min(used, allowance)} aria-valuetext={t.left(n(left))} className="relative h-3">
          <div className="absolute inset-x-0 top-1 h-1 rounded-full bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]" />
          <div className={cn("absolute top-1 left-0 h-1 rounded-full", low ? "bg-destructive" : "bg-primary")} style={{ width: `${share * 100}%` }} />
          {[0.25, 0.5, 0.75].map((m) => (
            <span key={m} aria-hidden="true" className="absolute top-0 h-3 w-px bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]" style={{ left: `${m * 100}%` }} />
          ))}
          <span aria-hidden="true" className="absolute -top-0.5 h-4 w-px bg-foreground" style={{ left: `${(1 - Math.min(1, threshold / Math.max(1, allowance))) * 100}%` }} />
        </div>
      </section>

      <section aria-labelledby={`${id}-p`} className="grid gap-2.5">
        <h3 id={`${id}-p`} className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
          {t.packs}
        </h3>
        <div role="radiogroup" aria-labelledby={`${id}-p`} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {packs.map((p, i) => {
            const selected = p.id === pack?.id;
            const saving = packSaving(p, packs);
            return (
              <button
                key={p.id}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setChosen(p.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  "relative grid gap-1 rounded-lg p-3.5 text-left transition-shadow motion-reduce:transition-none",
                  selected
                    ? "shadow-[inset_0_0_0_1.5px_var(--primary)]"
                    : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_26%,transparent)]",
                  FOCUS,
                )}
              >
                {selected ? <CornerTicks size={6} inset={-4} /> : null}
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[20px] font-semibold tracking-[-0.02em] tabular-nums">{n(p.credits)}</span>
                  {saving > 0 ? (
                    <span className="font-mono text-[10.5px] text-[color-mix(in_oklab,var(--primary),var(--foreground)_35%)]">{t.save(saving)}</span>
                  ) : p.tag ? (
                    <span className="font-mono text-[10px] text-muted-foreground uppercase">{p.tag}</span>
                  ) : null}
                </span>
                <span className="text-[12px] text-muted-foreground">{t.credits}</span>
                <span className="mt-1.5 flex items-baseline justify-between gap-2 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-2">
                  <span className="text-[14px] font-medium tabular-nums">{money(p.price)}</span>
                  <span className="font-mono text-[10.5px] text-muted-foreground">{t.per(money(Math.round((p.price / p.credits) * 100)))}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-3 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={auto}
            aria-labelledby={`${id}-a`}
            aria-describedby={`${id}-ah`}
            onClick={() => {
              setAuto(!auto);
              onAutoChange?.(!auto, threshold);
            }}
            className={cn(
              "relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors motion-reduce:transition-none",
              auto ? "bg-primary" : "bg-[color-mix(in_srgb,var(--foreground)_18%,transparent)]",
              FOCUS,
            )}
          >
            <span className={cn("absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform motion-reduce:transition-none", auto && "translate-x-4")} />
          </button>
          <div className="min-w-0 flex-1">
            <p id={`${id}-a`} className="text-[13.5px] font-medium">
              {t.auto}
            </p>
            <p id={`${id}-ah`} className="text-[12.5px] leading-relaxed text-muted-foreground">
              {t.autoHelp(n(threshold))}
            </p>
          </div>
          <label className="sr-only" htmlFor={`${id}-t`}>
            {t.threshold}
          </label>
          <select
            id={`${id}-t`}
            value={threshold}
            disabled={!auto}
            onChange={(e) => {
              setThreshold(Number(e.target.value));
              onAutoChange?.(auto, Number(e.target.value));
            }}
            className={cn("h-8 shrink-0 rounded-md bg-transparent px-2 font-mono text-[12px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] disabled:opacity-40", FOCUS)}
          >
            {thresholds.map((v) => (
              <option key={v} value={v}>
                {n(v)}
              </option>
            ))}
          </select>
        </div>
        {pack ? (
          <button
            type="button"
            onClick={() => onBuy?.(pack)}
            className={cn("h-10 w-full rounded-lg bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:opacity-90 sm:w-auto sm:justify-self-end", FOCUS)}
          >
            {t.buy(n(pack.credits), money(pack.price))}
          </button>
        ) : null}
      </div>
    </div>
  );
}
