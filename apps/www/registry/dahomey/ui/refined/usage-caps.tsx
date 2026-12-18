"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type UsageRow = {
  id: string;
  label: string;
  /** A short line under the label: the model, the feature. */
  detail?: string;
  /** Spent so far this month, in minor units. */
  spent: number;
  /** The monthly cap, in minor units (0: no cap). */
  cap: number;
  /** Spend per day so far, in minor units, oldest first. */
  daily?: number[];
};
export type CapStatus = "ok" | "watch" | "near" | "over";

/** The month-end spend if the pace so far keeps up. */
export function projectSpend(spent: number, dayOfMonth: number, daysInMonth: number): number {
  if (dayOfMonth <= 0) return spent;
  return Math.round((spent / dayOfMonth) * daysInMonth);
}

/** Where a row stands against its cap: fine, to watch (projected over), near (80 %), over. */
export function capStatus(spent: number, cap: number, projected: number): CapStatus {
  if (!cap) return "ok";
  if (spent >= cap) return "over";
  if (spent >= cap * 0.8) return "near";
  if (projected > cap) return "watch";
  return "ok";
}

const STATUS = {
  ok: { label: "Dans les clous", color: "var(--brand-3)" },
  watch: { label: "Rythme trop haut", color: "var(--brand-2)" },
  near: { label: "Plus de 80 %", color: "var(--primary)" },
  over: { label: "Plafond atteint", color: "var(--destructive)" },
} as const;

function Spark({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${28 - (v / max) * 24}`).join(" ");
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" className="h-7 w-full">
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Spend against caps, for metered services (AI models, SMS, storage): per line the month so
 * far, the cap, a bar with the projection to month end drawn after it, a status in words and
 * the daily pace; the cap can be changed in place (a number field with steps). The total sits
 * on top. Statuses are written, never told by colour alone.
 */
export function UsageCaps({
  rows,
  onCapChange,
  dayOfMonth,
  daysInMonth,
  currency = "EUR",
  locale = "fr-FR",
  step = 1000,
  title = "Coûts du mois",
  statusLabels,
  className,
}: {
  rows: UsageRow[];
  onCapChange?: (id: string, cap: number) => void;
  /** Today's day in the month, 1..31. */
  dayOfMonth: number;
  daysInMonth: number;
  currency?: string;
  locale?: string;
  /** The step of the cap field, in minor units. */
  step?: number;
  title?: string;
  statusLabels?: Partial<Record<CapStatus, string>>;
  className?: string;
}) {
  const [caps, setCaps] = React.useState<Record<string, number>>(() => Object.fromEntries(rows.map((r) => [r.id, r.cap])));
  const money = (minor: number, digits = 0) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: digits, minimumFractionDigits: digits }).format(minor / 100);
  const total = rows.reduce((n, r) => n + r.spent, 0);
  const totalCap = rows.reduce((n, r) => n + (caps[r.id] ?? 0), 0);
  const totalProjected = projectSpend(total, dayOfMonth, daysInMonth);
  const ids = React.useId();

  const setCap = (id: string, value: number) => {
    const v = Math.max(0, Math.round(value));
    setCaps((c) => ({ ...c, [id]: v }));
    onCapChange?.(id, v);
  };

  return (
    <section aria-labelledby={`${ids}-t`} className={cn("@container w-full rounded-2xl bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4 p-5">
        <div>
          <h3 id={`${ids}-t`} className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
            {title}
          </h3>
          <p className="mt-1.5 text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{money(total, 2)}</p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            sur {money(totalCap)} de plafonds · jour {dayOfMonth} sur {daysInMonth}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">Projection fin de mois</p>
          <p className="mt-1.5 text-[18px] font-semibold tabular-nums">{money(totalProjected)}</p>
        </div>
      </div>

      <ul className="grid">
        {rows.map((r) => {
          const cap = caps[r.id] ?? 0;
          const projected = projectSpend(r.spent, dayOfMonth, daysInMonth);
          const status = capStatus(r.spent, cap, projected);
          const s = { ...STATUS[status], label: statusLabels?.[status] ?? STATUS[status].label };
          const scaleMax = Math.max(cap, projected, r.spent, 1);
          const pct = (v: number) => `${Math.min(100, (v / scaleMax) * 100)}%`;
          return (
            <li key={r.id} className="grid gap-x-6 gap-y-3 border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-5 py-4 @min-[44rem]:grid-cols-[minmax(0,1fr)_120px_190px] @min-[44rem]:items-center">
              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-[14px] font-medium">
                    {r.label}
                    {r.detail ? <span className="ml-2 font-mono text-[11px] font-normal text-muted-foreground">{r.detail}</span> : null}
                  </p>
                  <p className="shrink-0 text-[13px] tabular-nums">
                    {money(r.spent, 2)}
                    {cap ? <span className="text-muted-foreground"> / {money(cap)}</span> : null}
                  </p>
                </div>
                <div className="relative mt-2.5 h-2 rounded-full bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 rounded-full opacity-35" style={{ width: pct(projected), background: s.color }} />
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 rounded-full" style={{ width: pct(r.spent), background: s.color }} />
                  {cap ? <span aria-hidden="true" className="absolute -inset-y-1 w-0.5 rounded-full bg-foreground" style={{ left: `calc(${pct(cap)} - 1px)` }} /> : null}
                </div>
                <p className="mt-2 flex items-center gap-2 text-[12px] text-muted-foreground">
                  <span aria-hidden="true" className="size-1.5 rotate-45" style={{ background: s.color }} />
                  <span className="font-medium text-foreground">{s.label}</span>
                  <span>· projeté {money(projected)}</span>
                </p>
              </div>
              <div className="hidden @min-[44rem]:block">{r.daily ? <Spark values={r.daily} color={s.color} /> : null}</div>
              <div className="flex items-center justify-end gap-2">
                <label htmlFor={`${ids}-${r.id}`} className="text-[12px] text-muted-foreground">
                  Plafond
                </label>
                <div className="flex h-9 w-[150px] flex-none items-center rounded-lg @min-[44rem]:w-auto @min-[44rem]:flex-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] has-focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring)]">
                  <button type="button" aria-label={`Baisser le plafond de ${r.label}`} onClick={() => setCap(r.id, cap - step)} className={cn("grid h-full w-8 place-items-center rounded-l-lg text-muted-foreground hover:text-foreground", FOCUS)}>
                    −
                  </button>
                  <input
                    id={`${ids}-${r.id}`}
                    inputMode="numeric"
                    value={String(Math.round(cap / 100))}
                    onChange={(e) => {
                      const n = Number(e.target.value.replace(/\D/g, ""));
                      if (!Number.isNaN(n)) setCap(r.id, n * 100);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                        e.preventDefault();
                        setCap(r.id, cap + (e.key === "ArrowUp" ? step : -step));
                      }
                    }}
                    aria-describedby={`${ids}-${r.id}-u`}
                    className="h-full w-full min-w-0 bg-transparent text-center text-[13px] tabular-nums outline-none"
                  />
                  <span id={`${ids}-${r.id}-u`} className="pr-1 text-[12px] text-muted-foreground">
                    {new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value}
                  </span>
                  <button type="button" aria-label={`Monter le plafond de ${r.label}`} onClick={() => setCap(r.id, cap + step)} className={cn("grid h-full w-8 place-items-center rounded-r-lg text-muted-foreground hover:text-foreground", FOCUS)}>
                    +
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
