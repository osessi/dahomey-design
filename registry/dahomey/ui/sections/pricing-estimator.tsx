"use client";

import { type ReactNode, useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { Odometer } from "@/components/dahomey/motion/odometer";
import { RangeSlider } from "@/components/dahomey/sections/range-slider";
import { Eyebrow, FIELD } from "@/components/dahomey/sections/section-ui";
import { compare, estimate, type EstimatorConfig, positionFromSize, sizeFromPosition, STEPS } from "@/components/dahomey/sections/pricing-estimate";

export type { EstimatorConfig } from "@/components/dahomey/sections/pricing-estimate";

/**
 * « What would it cost me? » asked on the pricing section: the visitor sets the size of their
 * market, the share to reach and the horizon; the team and its price follow at once. Every
 * control is native (range, text field, radio group); the result is announced once the visitor
 * pauses, not at every step of a slider. Optionally, the same volume done by people, with the
 * two assumptions printed, sourced and editable: an estimate, never a promise.
 */

export type PricingEstimatorProps = {
  config: EstimatorConfig;
  title?: string;
  /** The market: what is counted and its range (logarithmic). */
  market?: { label?: string; hint?: string; noun?: string; min?: number; max?: number; initial?: number };
  /** Starting share, in percent. */
  initialShare?: number;
  /** Horizons offered, in months. */
  horizons?: number[];
  initialHorizon?: number;
  /** Compares with a team of people doing the same volume. */
  comparison?: {
    title: string;
    capacityLabel: string;
    costLabel: string;
    capacityPerMonth: number;
    monthlyCost: number;
    sources?: { label: string; href: string }[];
  };
  /** Under the result: a note, a call to action. */
  footer?: ReactNode;
  className?: string;
};

/** Text once the value stops changing for `delay` ms: a live region that does not chatter. */
function useSettled(text: string, delay = 600) {
  const [settled, setSettled] = useState("");
  useEffect(() => {
    const t = window.setTimeout(() => setSettled(text), delay);
    return () => window.clearTimeout(t);
  }, [text, delay]);
  return settled;
}

/** Digits only, grouped as typed. Calls `onChange` with a positive whole number. */
function NumberField({ id, value, max, onChange, className, describedBy, prefix }: { id: string; value: number; max: number; onChange: (n: number) => void; className?: string; describedBy?: string; prefix?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const group = (n: number) => n.toLocaleString("fr-FR");
  return (
    <span className={cn(FIELD, "flex h-11 shrink-0 items-center gap-1 px-3.5 focus-within:ring-2 focus-within:ring-ring", className)}>
      {prefix ? (
        <span aria-hidden="true" className="font-mono text-[14px] text-muted-foreground">
          {prefix}
        </span>
      ) : null}
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-describedby={describedBy}
        value={draft ?? group(value)}
        onFocus={(e) => {
          setDraft(group(value));
          e.target.select();
        }}
        onBlur={() => setDraft(null)}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 8);
          setDraft(digits === "" ? "" : group(Number(digits)));
          if (digits !== "" && Number(digits) > 0) onChange(Math.min(Number(digits), max));
        }}
        className="w-full min-w-0 bg-transparent text-right font-mono text-[15px] font-medium tabular-nums outline-none"
      />
    </span>
  );
}

function Head({ htmlFor, title, hint, hintId, children }: { htmlFor?: string; title: string; hint: string; hintId?: string; children?: ReactNode }) {
  const Label = htmlFor ? "label" : "span";
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-0.5">
        <Label {...(htmlFor ? { htmlFor } : {})} className="text-[16px] font-semibold tracking-[-0.01em]">
          {title}
        </Label>
        <span id={hintId} className="text-[14px] text-muted-foreground">
          {hint}
        </span>
      </div>
      {children}
    </div>
  );
}

export function PricingEstimator({ config, title = "Estimez votre équipe.", market: m = {}, initialShare = 25, horizons = [1, 3, 6, 12], initialHorizon = 3, comparison, footer, className }: PricingEstimatorProps) {
  const uid = useId();
  const locale = config.locale ?? "fr-FR";
  const min = m.min ?? 500;
  const max = m.max ?? 200_000;
  const noun = m.noun ?? "entreprises";
  const [market, setMarket] = useState(m.initial ?? 20_000);
  const [share, setShare] = useState(initialShare);
  const [months, setMonths] = useState(initialHorizon);
  const [personCapacity, setPersonCapacity] = useState(comparison?.capacityPerMonth ?? 1);
  const [personCost, setPersonCost] = useState(comparison?.monthlyCost ?? 0);

  const count = (n: number) => n.toLocaleString(locale);
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency: config.currency, maximumFractionDigits: 0 }).format(n);
  const symbol = new Intl.NumberFormat(locale, { style: "currency", currency: config.currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? "";
  const units = (n: number) => `${count(n)} ${n === 1 ? config.unit.singular : config.unit.plural}`;

  const r = estimate(config, market, share, months);
  const vs = comparison ? compare(r.perMonth, r.monthlyCost, personCapacity, personCost) : null;
  const announced = useSettled(`${units(r.units)}, ${money(r.monthlyCost)} par mois, pour ${count(r.perMonth)} ${noun} par mois.`);
  const tickAt = (n: number) => ({ at: positionFromSize(n, min, max), label: n >= 1000 ? `${n / 1000} k` : String(n) });
  const ticks = [min, Math.round(Math.sqrt(min * max)), max].map(tickAt);

  return (
    <div className={cn("@container w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))]", className)} data-testid="pricing-estimator">
      <div className="grid @3xl:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col gap-8 p-6 @3xl:p-9">
          <div className="grid gap-2">
            <Eyebrow>Estimateur</Eyebrow>
            <h3 className="text-[24px] leading-tight font-medium tracking-[-0.03em] @3xl:text-[28px]">{title}</h3>
          </div>

          <div className="flex flex-col gap-3.5">
            <Head htmlFor={`${uid}-field`} title={m.label ?? "Votre marché"} hint={m.hint ?? `Les ${noun} qui correspondent à votre offre.`} hintId={`${uid}-hint`}>
              <NumberField id={`${uid}-field`} value={market} max={max * 10} onChange={setMarket} describedBy={`${uid}-hint`} className="w-[132px]" />
            </Head>
            <RangeSlider
              min={0}
              max={STEPS}
              value={positionFromSize(market, min, max)}
              onChange={(p) => setMarket(sizeFromPosition(p, min, max))}
              valueText={`${count(market)} ${noun}`}
              label={`${m.label ?? "Votre marché"}, de ${count(min)} à ${count(max)}`}
              describedBy={`${uid}-hint`}
              ticks={ticks}
            />
          </div>

          <div className="flex flex-col gap-3.5">
            <Head htmlFor={`${uid}-share`} title="Part à atteindre" hint="Combien de ce marché contacter.">
              <span aria-hidden="true" className="inline-flex h-11 min-w-[76px] items-center justify-center rounded-md bg-foreground px-3.5 font-mono text-[15px] font-semibold text-background tabular-nums">
                {share} %
              </span>
            </Head>
            <RangeSlider
              id={`${uid}-share`}
              min={1}
              max={100}
              value={share}
              onChange={setShare}
              valueText={`${share} % du marché`}
              ticks={[
                { at: 1, label: "1 %" },
                { at: 50, label: "50 %" },
                { at: 100, label: "100 %" },
              ]}
            />
          </div>

          <fieldset className="flex flex-col gap-3.5">
            <legend className="sr-only">Sur quelle durée</legend>
            <div aria-hidden="true">
              <Head title="Sur quelle durée" hint="Le temps pour atteindre cette part." />
            </div>
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${horizons.length}, minmax(0, 1fr))` }}>
              {horizons.map((h) => (
                <label
                  key={h}
                  className={cn(
                    "relative flex h-11 cursor-pointer items-center justify-center rounded-md text-[14px] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    h === months ? "bg-primary text-primary-foreground" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:bg-[var(--surface-3,var(--muted))] hover:text-foreground",
                  )}
                >
                  <input type="radio" name={`${uid}-horizon`} value={h} checked={h === months} onChange={() => setMonths(h)} className="sr-only" />
                  {h} mois
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="flex flex-col gap-7 bg-[var(--surface-2,var(--muted))] p-6 @3xl:p-9">
          <div className="flex flex-col gap-4">
            <Eyebrow>Votre équipe</Eyebrow>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <Odometer value={r.units} className="text-[64px] leading-none font-light tracking-[-0.045em] @3xl:text-[76px]" />
              <span className="text-[20px] tracking-[-0.02em] text-muted-foreground">{r.units === 1 ? config.unit.singular : config.unit.plural}</span>
            </p>
            <div role="img" aria-label={units(r.units)} className="flex flex-wrap items-center gap-1">
              {Array.from({ length: Math.min(r.units, 16) }, (_, i) => (
                <span key={i} className="dh-pe-pop size-6 rounded-[6px] bg-primary" style={{ animationDelay: `${Math.min(i, 8) * 28}ms`, opacity: 1 - Math.min(i, 15) * 0.035 }} />
              ))}
              {r.units > 16 ? <span className="ml-1 font-mono text-[12px] text-muted-foreground tabular-nums">+{count(r.units - 16)}</span> : null}
            </div>
            <p className="text-[14px] text-muted-foreground">
              <span className="font-semibold text-foreground tabular-nums">{count(r.perMonth)}</span> {noun} par mois, jusqu&apos;à {count(config.capacityPerMonth)} par {config.unit.singular}.
            </p>
          </div>

          <div className="flex flex-col gap-3 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-6">
            <p className="flex flex-wrap items-baseline gap-x-2.5">
              <Odometer value={r.monthlyCost} suffix={` ${symbol}`} decimals={0} locale={locale} className="text-[44px] leading-none font-light tracking-[-0.04em] text-primary @3xl:text-[52px]" />
              <span className="text-[15px] text-muted-foreground">par mois</span>
            </p>
            <dl className="text-[14px]">
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-muted-foreground">
                  {count(r.units)} × {money(config.monthly)} par {config.unit.singular}
                </dt>
                <dd className="font-mono tabular-nums">{money(r.monthlyCost)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-muted-foreground">Par an, payé au mois</dt>
                <dd className="font-mono tabular-nums">{money(r.yearlyCost)}</dd>
              </div>
              {r.annualCost !== null && r.annualSaving !== null ? (
                <div className="flex items-center justify-between gap-4 py-2">
                  <dt className="flex flex-wrap items-center gap-2 text-muted-foreground">
                    Par an, payé à l&apos;année
                    <span className="rounded-md bg-primary px-1.5 py-0.5 text-[12px] font-semibold text-primary-foreground">− {money(r.annualSaving)}</span>
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums">{money(r.annualCost)}</dd>
                </div>
              ) : null}
            </dl>
          </div>
          <p aria-live="polite" className="sr-only">
            {announced}
          </p>
        </div>
      </div>

      {comparison && vs ? (
        <div className="grid gap-6 p-6 @3xl:grid-cols-[1fr_1fr_1.1fr] @3xl:p-9" data-testid="pricing-comparison">
          <div className="grid content-start gap-3">
            <Eyebrow>{comparison.title}</Eyebrow>
            <p className="text-[14px] leading-relaxed text-muted-foreground">
              Le même volume, {count(r.perMonth)} {noun} par mois, fait par{" "}
              <span className="font-semibold text-foreground">
                {count(vs.people)} {vs.people === 1 ? "personne" : "personnes"}
              </span>
              .
            </p>
            {comparison.sources?.length ? (
              <p className="text-[12px] text-muted-foreground">
                Sources :{" "}
                {comparison.sources.map((s, i) => (
                  <span key={s.href}>
                    {i > 0 ? ", " : null}
                    <a href={s.href} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
                      {s.label}
                    </a>
                  </span>
                ))}
              </p>
            ) : null}
          </div>
          <div className="grid content-start gap-3">
            <label htmlFor={`${uid}-pcap`} className="grid gap-1.5 text-[13px] text-muted-foreground">
              {comparison.capacityLabel}
              <NumberField id={`${uid}-pcap`} value={personCapacity} max={100_000} onChange={setPersonCapacity} />
            </label>
            <label htmlFor={`${uid}-pcost`} className="grid gap-1.5 text-[13px] text-muted-foreground">
              {comparison.costLabel}
              <NumberField id={`${uid}-pcost`} value={personCost} max={1_000_000} onChange={setPersonCost} prefix={symbol} />
            </label>
          </div>
          <div className="grid content-start gap-3 rounded-lg bg-[var(--surface-2,var(--muted))] p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[14px]">
              <span className="text-muted-foreground">Avec des personnes</span>
              <span className="font-mono whitespace-nowrap tabular-nums">{money(vs.cost)} / mois</span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[14px]">
              <span className="text-muted-foreground">Avec l&apos;estimation</span>
              <span className="font-mono whitespace-nowrap tabular-nums">{money(r.monthlyCost)} / mois</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-3">
              <span className="text-[14px] font-medium">Écart</span>
              <span className="text-[26px] font-light tracking-[-0.03em] tabular-nums">{vs.saving > 0 ? `− ${vs.percent} %` : "aucun"}</span>
            </div>
          </div>
        </div>
      ) : null}
      {footer ? <div className="flex flex-col gap-4 px-6 pb-6 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:px-9 @3xl:pb-9">{footer}</div> : null}
      <style>{`.dh-pe-pop{animation:dh-pe-pop .4s cubic-bezier(.2,1.3,.4,1) both}@keyframes dh-pe-pop{from{transform:scale(.4);opacity:0}}@media (prefers-reduced-motion:reduce){.dh-pe-pop{animation:none}}`}</style>
    </div>
  );
}
