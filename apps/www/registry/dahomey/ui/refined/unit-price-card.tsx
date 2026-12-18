"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { money, unitPricing, type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { CornerTicks, FOCUS, Mark, Rosette } from "@/components/dahomey/refined/refined-ui";

type Cadence = "monthly" | "annual";

const CTA = "flex h-11 w-full items-center justify-center rounded-lg bg-primary text-[14px] font-medium text-primary-foreground transition-opacity hover:opacity-90";

const TEXT = {
  fr: {
    period: "Période de facturation",
    monthly: "Mensuel",
    annual: "Annuel",
    perMonth: "/ mois",
    perYear: "/ an",
    per: "par",
    quantity: "Nombre",
    less: "Retirer un",
    more: "Ajouter un",
    total: "Total",
    billedMonthly: "Facturé chaque mois. Ajoute ou retire des unités quand tu veux.",
    billedYearly: (s: string, u: string) => `Facturé une fois par an : ${s} d'économie par ${u} par rapport au mensuel.`,
    save: (p: number) => `−${p} %`,
    taxes: (c: string) => `Prix en ${c}, hors taxes.`,
  },
  en: {
    period: "Billing period",
    monthly: "Monthly",
    annual: "Yearly",
    perMonth: "/ month",
    perYear: "/ year",
    per: "per",
    quantity: "Quantity",
    less: "Remove one",
    more: "Add one",
    total: "Total",
    billedMonthly: "Billed every month. Add or remove units whenever you like.",
    billedYearly: (s: string, u: string) => `Billed once a year: saves ${s} per ${u} against monthly.`,
    save: (p: number) => `−${p}%`,
    taxes: (c: string) => `Prices in ${c}, before taxes.`,
  },
};

/**
 * A pricing card for a product sold by the unit (a seat, an agent, a site): one price per unit,
 * a monthly or yearly switch that says what the year saves, a quantity stepper that writes the
 * total, what one unit does, and the action. Prices in integer minor units.
 */
export function UnitPriceCard({
  unit,
  prices,
  currency = "EUR",
  includes,
  quantity: quantityProp,
  defaultQuantity = 1,
  min = 1,
  max = 50,
  onQuantityChange,
  defaultCadence = "monthly",
  onCadenceChange,
  action,
  badge,
  locale = "fr",
  className,
}: {
  /** The unit sold, singular and plural: { one: "agent", many: "agents" }. */
  unit: { one: string; many: string };
  /** Price of one unit, in minor units, for a month and for a year. */
  prices: { monthly: number; annual: number };
  currency?: string;
  /** What one unit does or includes. */
  includes: string[];
  quantity?: number;
  defaultQuantity?: number;
  min?: number;
  max?: number;
  onQuantityChange?: (q: number) => void;
  defaultCadence?: Cadence;
  onCadenceChange?: (c: Cadence) => void;
  /** The call to action under the list: a link with href, a button with onClick. */
  action?: { label: string; href?: string; onClick?: () => void };
  /** A short word over the price: « Le plus choisi ». */
  badge?: string;
  locale?: Locale;
  className?: string;
}) {
  const t = TEXT[locale];
  const [cadence, setCadence] = React.useState<Cadence>(defaultCadence);
  const [innerQ, setInnerQ] = React.useState(defaultQuantity);
  const quantity = quantityProp ?? innerQ;
  const p = unitPricing(prices, cadence, quantity);
  const ids = React.useId();
  const radios = React.useRef<(HTMLButtonElement | null)[]>([]);

  const setQ = (q: number) => {
    const next = Math.min(max, Math.max(min, Math.round(Number.isFinite(q) ? q : min)));
    if (quantityProp === undefined) setInnerQ(next);
    onQuantityChange?.(next);
  };
  const choose = (c: Cadence) => {
    setCadence(c);
    onCadenceChange?.(c);
  };
  const order: Cadence[] = ["monthly", "annual"];
  const onRadioKey = (e: React.KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const next = order[(order.indexOf(cadence) + 1) % 2];
    choose(next);
    radios.current[order.indexOf(next)]?.focus();
  };
  const per = cadence === "monthly" ? t.perMonth : t.perYear;
  const savePct = Math.round(p.savingRatio * 100);

  return (
    <section aria-labelledby={`${ids}-unit`} className={cn("relative grid gap-6 rounded-xl bg-[var(--surface-1,var(--card))] p-6 text-foreground sm:p-8", className)}>
      <CornerTicks />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={`${ids}-unit`} className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
          <Mark size={6} />
          {t.per} {unit.one}
        </h3>
        <div role="radiogroup" aria-label={t.period} className="inline-flex rounded-lg bg-[var(--surface-2,var(--muted))] p-0.5">
          {order.map((c, i) => (
            <button
              key={c}
              ref={(el) => {
                radios.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={cadence === c}
              tabIndex={cadence === c ? 0 : -1}
              onClick={() => choose(c)}
              onKeyDown={onRadioKey}
              className={cn(
                "flex h-7 items-center gap-1.5 rounded-md px-3 text-[13px] text-muted-foreground transition-colors duration-200 motion-reduce:transition-none",
                cadence === c && "bg-background text-foreground shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]",
                FOCUS,
              )}
            >
              {c === "monthly" ? t.monthly : t.annual}
              {c === "annual" && savePct > 0 ? <span className="font-mono text-[11px] text-primary">{t.save(savePct)}</span> : null}
            </button>
          ))}
        </div>
      </div>

      <div>
        {badge ? <p className="mb-2 font-mono text-[11px] tracking-[0.06em] text-primary uppercase">{badge}</p> : null}
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span key={`${cadence}`} className="text-[52px] leading-none font-semibold tracking-[-0.045em] tabular-nums motion-safe:animate-[dh-price-in_320ms_cubic-bezier(0.2,0.8,0.2,1)]">
            {money(p.unit, currency, locale)}
          </span>
          <span className="text-[15px] text-muted-foreground">
            {t.per} {unit.one} {per}
          </span>
        </p>
        <p aria-live="polite" className="mt-2 min-h-5 text-[13px] text-muted-foreground">
          {cadence === "annual" && p.savingPerUnit ? t.billedYearly(money(p.savingPerUnit, currency, locale), unit.one) : t.billedMonthly}
        </p>
      </div>

      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-y border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] py-4">
        <label htmlFor={`${ids}-q`} className="text-[13px] text-muted-foreground">
          {t.quantity}
        </label>
        <div className="flex items-center justify-end gap-3">
          <div className="inline-flex items-center rounded-lg bg-[var(--surface-2,var(--muted))]">
            <button type="button" aria-label={t.less} disabled={quantity <= min} onClick={() => setQ(quantity - 1)} className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:text-foreground disabled:opacity-40", FOCUS)}>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
            <input
              id={`${ids}-q`}
              type="number"
              inputMode="numeric"
              min={min}
              max={max}
              value={quantity}
              onChange={(e) => setQ(Number(e.target.value))}
              className={cn("h-8 w-12 [appearance:textfield] bg-transparent text-center font-mono text-[14px] tabular-nums [&::-webkit-inner-spin-button]:appearance-none", FOCUS, "rounded-md")}
            />
            <button type="button" aria-label={t.more} disabled={quantity >= max} onClick={() => setQ(quantity + 1)} className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:text-foreground disabled:opacity-40", FOCUS)}>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                <path d="M3.5 8h9M8 3.5v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <span className="font-mono text-[12px] text-muted-foreground">{quantity > 1 ? unit.many : unit.one}</span>
        </div>
        <span className="text-[13px] text-muted-foreground">{t.total}</span>
        <output htmlFor={`${ids}-q`} aria-live="polite" className="text-right text-[15px] font-semibold tabular-nums">
          {money(p.total, currency, locale)} <span className="font-normal text-muted-foreground">{per}</span>
        </output>
      </div>

      <ul className="grid gap-2.5">
        {includes.map((line) => (
          <li key={line} className="flex gap-2.5 text-[14.5px] leading-snug">
            <Rosette size={16} className="mt-px" />
            {line}
          </li>
        ))}
      </ul>

      {action ? (
        action.href ? (
          <a href={action.href} onClick={action.onClick} className={cn(CTA, FOCUS)}>
            {action.label}
          </a>
        ) : (
          <button type="button" onClick={action.onClick} className={cn(CTA, FOCUS)}>
            {action.label}
          </button>
        )
      ) : null}
      <p className="-mt-3 text-[12px] text-muted-foreground">{t.taxes(currency)}</p>
      <style>{`@keyframes dh-price-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
    </section>
  );
}
