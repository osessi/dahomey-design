"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { growth, mrrSeries, type MrrMonth } from "@/components/dahomey/refined/screens-core";

const TEXT = {
  fr: {
    mrr: "Revenu mensuel récurrent",
    net: "Net du mois",
    added: "Nouveaux",
    expansion: "Hausses",
    contraction: "Baisses",
    churned: "Départs",
    vs: "vs mois précédent",
    chart: "Courbe du revenu mensuel récurrent, mois par mois. Flèches gauche et droite pour parcourir.",
  },
  en: {
    mrr: "Monthly recurring revenue",
    net: "Net this month",
    added: "New",
    expansion: "Expansion",
    contraction: "Contraction",
    churned: "Churned",
    vs: "vs last month",
    chart: "Monthly recurring revenue curve, month by month. Left and right arrows to move.",
  },
};

const POS = ["added", "expansion"] as const;
const NEG = ["contraction", "churned"] as const;
const INK = { added: "var(--primary)", expansion: "var(--brand-3)", contraction: "var(--brand-2)", churned: "var(--destructive)" };

/**
 * The MRR curve of a subscription business with what moved it: the line of MRR month by month
 * above, and under it each month's movements as bars, new and expansion up, contraction and
 * churn down. The header gives the MRR of the chosen month, its growth and the net movement;
 * hover or arrow keys choose a month and the breakdown follows. Amounts in minor units; shapes
 * stretch with the container while labels stay at their size.
 */
export function MrrChart({
  start,
  months,
  currency = "EUR",
  locale = "fr",
  className,
}: {
  /** The MRR before the first month, in minor units. */
  start: number;
  months: MrrMonth[];
  currency?: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-US";
  const series = React.useMemo(() => mrrSeries(start, months), [start, months]);
  const [active, setActive] = React.useState(series.length - 1);
  const cur = series[active];
  const prev = active > 0 ? series[active - 1].mrr : start;
  const g = growth(prev, cur.mrr);
  const fmt = (v: number) => new Intl.NumberFormat(tag, { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(v / 100);

  const maxMrr = Math.max(...series.map((s) => s.mrr), start) * 1.08;
  const minMrr = Math.min(...series.map((s) => s.mrr), start) * 0.86;
  const up = Math.max(...series.map((s) => s.added + s.expansion), 1);
  const down = Math.max(...series.map((s) => s.contraction + s.churned), 1);
  const n = series.length;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const y = (v: number) => 100 - ((v - minMrr) / (maxMrr - minMrr)) * 100;
  const line = series.map((s, i) => `${x(i)},${y(s.mrr)}`).join(" ");
  const area = `${x(0)},100 ${line} ${x(n - 1)},100`;

  const onKey = (e: React.KeyboardEvent) => {
    const next = e.key === "ArrowRight" ? active + 1 : e.key === "ArrowLeft" ? active - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    setActive(Math.max(0, Math.min(n - 1, next)));
  };

  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setActive(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - box.left) / box.width) * n))));
  };

  return (
    <div className={cn("@container w-full rounded-xl bg-[var(--surface-1,var(--card))] p-4 sm:p-5", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
            {t.mrr} · {cur.month}
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{fmt(cur.mrr)}</span>
            <span className={cn("font-mono text-[12px] tabular-nums", g >= 0 ? "text-[color-mix(in_oklab,var(--brand-3),var(--foreground)_25%)]" : "text-destructive")}>
              {g >= 0 ? "+" : "−"}
              {Math.abs(g * 100).toLocaleString(tag, { maximumFractionDigits: 1 })} %
            </span>
          </p>
          <p className="mt-0.5 text-[12px] text-muted-foreground">{t.vs}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-1 text-[12.5px] @[520px]:grid-cols-5" aria-live="polite">
          {[...POS, ...NEG].map((k) => (
            <div key={k} className="flex items-center gap-2 @[520px]:block">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <span aria-hidden="true" className="size-2 rounded-[2px]" style={{ backgroundColor: INK[k] }} />
                {t[k]}
              </dt>
              <dd className="font-mono tabular-nums">
                {NEG.includes(k as (typeof NEG)[number]) ? "−" : "+"}
                {fmt(cur[k])}
              </dd>
            </div>
          ))}
          <div className="flex items-center gap-2 @[520px]:block">
            <dt className="text-muted-foreground">{t.net}</dt>
            <dd className="font-mono font-medium tabular-nums">
              {cur.net >= 0 ? "+" : "−"}
              {fmt(Math.abs(cur.net))}
            </dd>
          </div>
        </dl>
      </div>

      <div
        role="group"
        tabIndex={0}
        aria-label={t.chart}
        onKeyDown={onKey}
        onPointerMove={pick}
        className="relative mt-5 cursor-crosshair rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {/* The curve. */}
        <div className="relative h-[180px]">
          {[0.25, 0.5, 0.75].map((f) => (
            <span
              key={f}
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-dashed border-[color-mix(in_srgb,var(--foreground)_9%,transparent)]"
              style={{ top: `${f * 100}%` }}
            />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
            <polygon points={area} fill="color-mix(in srgb, var(--primary) 9%, transparent)" />
            <polyline points={line} fill="none" stroke="var(--primary)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <line x1={x(active)} x2={x(active)} y1="0" y2="100" stroke="var(--foreground)" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="3 3" />
          </svg>
          <span
            aria-hidden="true"
            className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-primary ring-2 ring-[var(--surface-1,var(--card))]"
            style={{ left: `${x(active)}%`, top: `${y(cur.mrr)}%` }}
          />
          <span aria-hidden="true" className="absolute -top-1 left-0 font-mono text-[10px] text-muted-foreground">
            {fmt(Math.round(maxMrr / 100) * 100)}
          </span>
        </div>
        {/* The movements. */}
        <div aria-hidden="true" className="relative mt-3 h-[84px]">
          <span className="absolute inset-x-0 border-t border-[color-mix(in_srgb,var(--foreground)_18%,transparent)]" style={{ top: `${(up / (up + down)) * 100}%` }} />
          {series.map((s, i) => {
            const zero = (up / (up + down)) * 100;
            let above = 0;
            let below = 0;
            return (
              <span key={s.month} className="absolute inset-y-0" style={{ left: `${(i / n) * 100 + (100 / n) * 0.22}%`, width: `${(100 / n) * 0.56}%` }}>
                {POS.map((k) => {
                  const h = (s[k] / (up + down)) * 100;
                  const top = zero - above - h;
                  above += h;
                  return <span key={k} className={cn("absolute inset-x-0", i !== active && "opacity-55")} style={{ top: `${top}%`, height: `${h}%`, backgroundColor: INK[k] }} />;
                })}
                {NEG.map((k) => {
                  const h = (s[k] / (up + down)) * 100;
                  const top = zero + below;
                  below += h;
                  return <span key={k} className={cn("absolute inset-x-0", i !== active && "opacity-55")} style={{ top: `${top}%`, height: `${h}%`, backgroundColor: INK[k] }} />;
                })}
              </span>
            );
          })}
        </div>
        <div aria-hidden="true" className="relative mt-2 h-4">
          {series.map((s, i) => (
            <span
              key={s.month}
              className={cn(
                "absolute -translate-x-1/2 font-mono text-[10px] tabular-nums",
                i === active ? "text-foreground" : "text-muted-foreground",
                n > 8 && i !== active && ((n - 1 - i) % 2 === 1 || Math.abs(i - active) === 1) && "hidden @[560px]:inline",
              )}
              style={{ left: `${x(i)}%` }}
            >
              {s.month}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
