"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { planTotal, type BillingPeriod, type PlanPrice } from "@/components/dahomey/refined/kit-core";
import { formatMoney } from "@/components/dahomey/refined/refined-core";
import { CornerTicks, FOCUS, Mark, Rosette } from "@/components/dahomey/refined/refined-ui";

export type Plan = {
  id: string;
  name: string;
  /** One line under the name: « Pour une petite équipe ». */
  blurb: string;
  price: PlanPrice;
  features: string[];
  /** A small tag: « Conseillé ». */
  tag?: string;
  /** Seats included at most; more makes the plan unavailable. */
  maxSeats?: number;
};

const TEXT = {
  fr: {
    period: "Facturation",
    month: "Mensuelle",
    year: "Annuelle",
    yearNote: "2 mois offerts",
    seats: "Sièges",
    less: "Retirer un siège",
    more: "Ajouter un siège",
    perSeat: "/ siège / mois",
    current: "Actuelle",
    plans: "Formules",
    upTo: (n: number) => `jusqu'à ${n} sièges`,
    summary: (seats: number, perMonth: string) => `${seats} siège${seats > 1 ? "s" : ""} · ${perMonth} par mois`,
    billed: (amount: string, period: BillingPeriod) => (period === "year" ? `${amount} facturés chaque année` : `${amount} facturés chaque mois`),
    saving: (amount: string) => `${amount} économisés par an`,
    choose: (name: string) => `Passer à ${name}`,
    keep: "C'est déjà ta formule",
  },
  en: {
    period: "Billing",
    month: "Monthly",
    year: "Yearly",
    yearNote: "2 months free",
    seats: "Seats",
    less: "Remove a seat",
    more: "Add a seat",
    perSeat: "/ seat / month",
    current: "Current",
    plans: "Plans",
    upTo: (n: number) => `up to ${n} seats`,
    summary: (seats: number, perMonth: string) => `${seats} seat${seats > 1 ? "s" : ""} · ${perMonth} a month`,
    billed: (amount: string, period: BillingPeriod) => (period === "year" ? `${amount} billed every year` : `${amount} billed every month`),
    saving: (amount: string) => `${amount} saved a year`,
    choose: (name: string) => `Switch to ${name}`,
    keep: "This is already your plan",
  },
};

/**
 * Choosing a plan inside an app: monthly or yearly billing, a seat count, then the plans as one
 * radio group (arrow keys move the choice). The price shown is per seat and per month for the
 * chosen billing; the summary says the seat total, what is billed and when, and the yearly
 * saving. The current plan is marked and cannot be chosen again at the same seat count.
 */
export function PlanPicker({
  plans,
  currentPlan,
  currentSeats,
  defaultPlan,
  defaultSeats = 1,
  defaultPeriod = "year",
  currency = "EUR",
  locale = "fr",
  onConfirm,
  className,
}: {
  plans: Plan[];
  currentPlan?: string;
  currentSeats?: number;
  defaultPlan?: string;
  defaultSeats?: number;
  defaultPeriod?: BillingPeriod;
  currency?: string;
  locale?: "fr" | "en";
  onConfirm?: (choice: { plan: Plan; seats: number; period: BillingPeriod; perBilling: number }) => void;
  className?: string;
}) {
  const t = TEXT[locale];
  const money = (minor: number) => formatMoney(minor, currency, locale === "fr" ? "fr-FR" : "en-GB");
  const [period, setPeriod] = React.useState<BillingPeriod>(defaultPeriod);
  const [seats, setSeats] = React.useState(Math.max(1, currentSeats ?? defaultSeats));
  const [chosen, setChosen] = React.useState(defaultPlan ?? currentPlan ?? plans[0]?.id);
  const name = React.useId();
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const available = (p: Plan) => !p.maxSeats || seats <= p.maxSeats;
  // Too many seats for the chosen plan: the first plan that takes them stands in.
  const picked = plans.find((p) => p.id === chosen) ?? plans[0];
  const plan = picked && !available(picked) ? (plans.find(available) ?? picked) : picked;
  if (!plan) return null;
  const total = planTotal(plan.price, seats, period);
  const unchanged = plan.id === currentPlan && seats === (currentSeats ?? seats);

  const onRadioKey = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    for (let k = 1; k <= plans.length; k++) {
      const i = (index + step * k + plans.length) % plans.length;
      if (available(plans[i])) {
        setChosen(plans[i].id);
        refs.current[i]?.focus();
        return;
      }
    }
  };

  return (
    <div className={cn("grid gap-5 text-foreground", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <fieldset className="grid gap-1.5">
          <legend className="mb-1.5 font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{t.period}</legend>
          <div className="flex rounded-lg bg-[var(--surface-2,var(--muted))] p-1">
            {(["month", "year"] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
                className={cn(
                  "flex h-8 items-center gap-2 rounded-md px-3 text-[13px] transition-colors motion-reduce:transition-none",
                  period === p
                    ? "bg-[var(--surface-1,var(--card))] font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]"
                    : "text-muted-foreground hover:text-foreground",
                  FOCUS,
                )}
              >
                {p === "month" ? t.month : t.year}
                {p === "year" ? <span className="font-mono text-[10px] tracking-[0.04em] text-[color-mix(in_oklab,var(--primary),var(--foreground)_35%)] uppercase">{t.yearNote}</span> : null}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-1.5">
          <span id={`${name}-seats`} className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
            {t.seats}
          </span>
          <div className="flex h-10 items-center rounded-lg shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)]">
            <button
              type="button"
              aria-label={t.less}
              disabled={seats <= 1}
              onClick={() => setSeats((s) => Math.max(1, s - 1))}
              className={cn("grid size-10 place-items-center rounded-l-lg text-[18px] text-muted-foreground hover:text-foreground disabled:opacity-40", FOCUS)}
            >
              −
            </button>
            <input
              aria-labelledby={`${name}-seats`}
              inputMode="numeric"
              value={seats}
              onChange={(e) => {
                const n = Number(e.target.value.replace(/\D/g, ""));
                if (n >= 1 && n <= 999) setSeats(n);
              }}
              className="h-full w-12 bg-transparent text-center font-mono text-[14px] tabular-nums outline-none focus-visible:bg-[var(--surface-2,var(--muted))]"
            />
            <button
              type="button"
              aria-label={t.more}
              disabled={seats >= 999}
              onClick={() => setSeats((s) => Math.min(999, s + 1))}
              className={cn("grid size-10 place-items-center rounded-r-lg text-[18px] text-muted-foreground hover:text-foreground", FOCUS)}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div role="radiogroup" aria-label={t.plans} className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(176px,1fr))]">
        {plans.map((p, i) => {
          const selected = p.id === plan.id;
          const ok = available(p);
          const monthly = period === "year" ? p.price.yearly : p.price.monthly;
          return (
            <button
              key={p.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={!ok || undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => ok && setChosen(p.id)}
              onKeyDown={(e) => onRadioKey(e, i)}
              className={cn(
                "relative grid content-start gap-3 rounded-xl p-4 text-left transition-[background-color,box-shadow] motion-reduce:transition-none",
                selected
                  ? "bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1.5px_var(--primary)]"
                  : "bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_24%,transparent)]",
                !ok && "cursor-not-allowed opacity-50",
                FOCUS,
              )}
            >
              {selected ? <CornerTicks size={7} inset={-5} /> : null}
              <span className="flex items-center gap-2">
                <span className={cn("grid size-4 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_currentColor]", selected ? "text-primary" : "text-muted-foreground")}>
                  {selected ? <span className="size-2 rounded-full bg-primary" /> : null}
                </span>
                <span className="text-[15px] font-semibold tracking-[-0.01em]">{p.name}</span>
                {p.id === currentPlan ? (
                  <span className="ml-auto font-mono text-[9.5px] tracking-[0.1em] text-muted-foreground uppercase">{t.current}</span>
                ) : p.tag ? (
                  <span className="ml-auto rounded-[3px] bg-primary px-1.5 font-mono text-[9.5px] leading-[16px] tracking-[0.1em] text-primary-foreground uppercase">{p.tag}</span>
                ) : null}
              </span>
              <span className="text-[12.5px] leading-snug text-muted-foreground">{p.blurb}</span>
              <span className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-[24px] font-semibold tracking-[-0.03em] whitespace-nowrap tabular-nums">{money(monthly)}</span>
                <span className="text-[12px] whitespace-nowrap text-muted-foreground">{t.perSeat}</span>
              </span>
              {p.maxSeats ? <span className="-mt-2 font-mono text-[10.5px] text-muted-foreground">{t.upTo(p.maxSeats)}</span> : null}
              <span className="grid gap-1.5 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-3">
                {p.features.map((f) => (
                  <span key={f} className="flex items-start gap-2 text-[12.5px] leading-snug">
                    <Mark size={5} className="mt-[6px]" />
                    {f}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[var(--surface-2,var(--muted))] p-4">
        <div className="grid gap-0.5" aria-live="polite">
          <p className="text-[14px] font-medium">
            {plan.name} · {t.summary(seats, money(total.perMonth))}
          </p>
          <p className="text-[12.5px] text-muted-foreground">
            {t.billed(money(total.perBilling), period)}
            {period === "year" && total.yearlySaving > 0 ? (
              <span className="ml-2 inline-flex items-center gap-1 text-foreground">
                <Rosette size={12} />
                {t.saving(money(total.yearlySaving))}
              </span>
            ) : null}
          </p>
        </div>
        <button
          type="button"
          disabled={unchanged}
          onClick={() => onConfirm?.({ plan, seats, period, perBilling: total.perBilling })}
          className={cn(
            "h-10 rounded-lg bg-primary px-4 text-[13.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[var(--surface-3,var(--muted))] disabled:text-muted-foreground",
            FOCUS,
          )}
        >
          {unchanged ? t.keep : t.choose(plan.name)}
        </button>
      </div>
    </div>
  );
}
