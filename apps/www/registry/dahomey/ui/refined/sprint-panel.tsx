"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";

export type Sprint = {
  id: string;
  name: string;
  /** YYYY-MM-DD. */
  start: string;
  end: string;
  status: "active" | "upcoming" | "done";
  goal?: string;
  /** Total work planned (points or tasks). */
  scope: number;
  /** Work left at the end of each day so far, from the first day. */
  remaining?: number[];
  /** The work split by state, for the bar under the chart. */
  byState?: { label: string; count: number; tone?: "primary" | "brand-2" | "brand-3" | "muted" }[];
};

const DAY = 86_400_000;
const dayNum = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);

/** Days in a sprint, both ends included. */
export const sprintDays = (s: Pick<Sprint, "start" | "end">) => dayNum(s.end) - dayNum(s.start) + 1;

/** The ideal burndown: from the full scope on day one to zero on the last day. */
export function idealLine(scope: number, days: number): number[] {
  if (days <= 1) return [0];
  return Array.from({ length: days }, (_, i) => Math.round((scope * (days - 1 - i) * 100) / (days - 1)) / 100);
}

/** Whether the work left is above the ideal line on the last known day (late) or at/below it. */
export function burndownPace(scope: number, days: number, remaining: number[]) {
  if (!remaining.length) return { day: 0, gap: 0, late: false };
  const day = remaining.length - 1;
  const gap = Math.round((remaining[day] - idealLine(scope, days)[Math.min(day, days - 1)]) * 10) / 10;
  return { day, gap, late: gap > 0 };
}

function Burndown({ sprint, todayLabel }: { sprint: Sprint; todayLabel: string }) {
  const days = sprintDays(sprint);
  const ideal = idealLine(sprint.scope, days);
  const rem = sprint.remaining ?? [];
  // Lines are drawn in a 100 × 100 box stretched to the frame; labels and points are HTML, so text never scales.
  const px = (i: number) => (i / Math.max(1, days - 1)) * 100;
  const py = (v: number) => (1 - v / Math.max(1, sprint.scope)) * 100;
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(2)} ${py(v).toFixed(2)}`).join(" ");
  const ticks = [sprint.scope, Math.round(sprint.scope / 2), 0];
  const last = rem.length - 1;
  const mono = "font-mono text-[10.5px] text-muted-foreground tabular-nums";
  return (
    <div aria-hidden="true" className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2">
      <div className="relative h-40">
        {ticks.map((t) => (
          <span key={t} className={cn(mono, "absolute right-0 -translate-y-1/2")} style={{ top: `${py(t)}%` }}>
            {t}
          </span>
        ))}
      </div>
      <div className="relative h-40">
        {ticks.map((t) => (
          <span key={t} className="absolute inset-x-0 h-px bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]" style={{ top: `${py(t)}%` }} />
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          <path d={path(ideal)} fill="none" stroke="var(--muted-foreground)" strokeWidth={1.2} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          {rem.length ? (
            <>
              <path d={`${path(rem)} L${px(last)} 100 L0 100 Z`} fill="color-mix(in oklab, var(--primary) 12%, transparent)" />
              <path d={path(rem)} fill="none" stroke="var(--primary)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </>
          ) : null}
        </svg>
        {rem.map((v, i) => (
          <span
            key={i}
            className={cn("absolute -translate-x-1/2 -translate-y-1/2 rounded-full", i === last ? "size-2.5 bg-primary" : "size-1.5 bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1.2px_var(--primary)]")}
            style={{ left: `${px(i)}%`, top: `${py(v)}%` }}
          />
        ))}
        {rem.length && sprint.status === "active" ? <span className="absolute inset-y-0 w-px border-l border-dashed border-[color-mix(in_srgb,var(--foreground)_35%,transparent)]" style={{ left: `${px(last)}%` }} /> : null}
      </div>
      <span />
      <div className="relative mt-1.5 h-4">
        <span className={cn(mono, "absolute left-0")}>J1</span>
        {rem.length && sprint.status === "active" ? (
          <span className={cn(mono, "absolute -translate-x-1/2 text-foreground")} style={{ left: `${px(last)}%` }}>
            {todayLabel}
          </span>
        ) : null}
        <span className={cn(mono, "absolute right-0")}>J{days}</span>
      </div>
    </div>
  );
}

/**
 * Sprints (or cycles) and the one you look at: on the left the list, active first, then
 * upcoming, then done, each with its progress; on the right the dates and days left, the goal,
 * scope / done / left, a burndown against the ideal line, and the work split by state. The pace
 * is said in words (ahead or behind the line), not by colour only. Arrows move in the list.
 */
export function SprintPanel({
  sprints,
  defaultSelected,
  locale = "fr-FR",
  unit = "pts",
  groupLabels = { active: "En cours", upcoming: "À venir", done: "Terminés" },
  todayLabel = "Auj.",
  className,
}: {
  sprints: Sprint[];
  defaultSelected?: string;
  locale?: string;
  /** The unit of work: « pts », « tâches ». */
  unit?: string;
  groupLabels?: Record<Sprint["status"], string>;
  todayLabel?: string;
  className?: string;
}) {
  const ordered = (["active", "upcoming", "done"] as const).flatMap((st) => sprints.filter((s) => s.status === st));
  const [selected, setSelected] = React.useState(defaultSelected ?? ordered[0]?.id);
  const refs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const s = sprints.find((x) => x.id === selected) ?? ordered[0];
  const fmt = (iso: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const done = (x: Sprint) => x.scope - (x.remaining?.at(-1) ?? (x.status === "done" ? 0 : x.scope));
  const ids = React.useId();
  const num = (n: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n);

  const onKey = (e: React.KeyboardEvent, id: string) => {
    const i = ordered.findIndex((x) => x.id === id);
    const j = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? ordered.length - 1 : null;
    if (j === null) return;
    e.preventDefault();
    const next = ordered[Math.max(0, Math.min(ordered.length - 1, j))];
    setSelected(next.id);
    refs.current[next.id]?.focus();
  };

  if (!s) return null;
  const days = sprintDays(s);
  const left = s.status === "active" ? Math.max(0, days - (s.remaining?.length ?? 0)) : s.status === "upcoming" ? days : 0;
  const pace = burndownPace(s.scope, days, s.remaining ?? []);
  const totalState = (s.byState ?? []).reduce((n, b) => n + b.count, 0);

  return (
    <div className={cn("@container w-full overflow-hidden rounded-2xl bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]", className)}>
      <div className="grid @min-[46rem]:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label="Sprints" className="border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] p-2 @min-[46rem]:border-r @min-[46rem]:border-b-0">
          {(["active", "upcoming", "done"] as const).map((st) => {
            const list = sprints.filter((x) => x.status === st);
            if (!list.length) return null;
            return (
              <div key={st} className="mb-2 last:mb-0">
                <p className="px-2 pt-1.5 pb-1 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{groupLabels[st]}</p>
                <ul className="grid gap-px">
                  {list.map((x) => {
                    const share = x.scope ? done(x) / x.scope : 0;
                    return (
                      <li key={x.id}>
                        <button
                          ref={(el) => {
                            refs.current[x.id] = el;
                          }}
                          type="button"
                          aria-current={x.id === s.id ? "true" : undefined}
                          onClick={() => setSelected(x.id)}
                          onKeyDown={(e) => onKey(e, x.id)}
                          className={cn("grid w-full gap-1.5 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--surface-2,var(--muted))] aria-[current=true]:bg-[var(--surface-2,var(--muted))]", FOCUS)}
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-2 text-[13px] font-medium">
                              {x.status === "active" ? <span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-primary" /> : null}
                              {x.status === "done" ? <Rosette size={13} /> : null}
                              <span className="truncate">{x.name}</span>
                            </span>
                            <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground">
                              {fmt(x.start)} – {fmt(x.end)}
                            </span>
                          </span>
                          <span aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
                            <span className="block h-full rounded-full bg-primary" style={{ width: `${share * 100}%` }} />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <section aria-labelledby={`${ids}-n`} aria-live="polite" className="grid content-start gap-5 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 id={`${ids}-n`} className="text-[18px] font-semibold tracking-[-0.02em]">
                {s.name}
              </h3>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                {fmt(s.start)} → {fmt(s.end)} · {days} jours
              </p>
            </div>
            <p className="rounded-full bg-[var(--surface-2,var(--muted))] px-2.5 py-1 text-[12px]">
              {s.status === "done" ? "Terminé" : s.status === "upcoming" ? `Commence le ${fmt(s.start)}` : `${left} jour${left > 1 ? "s" : ""} restant${left > 1 ? "s" : ""}`}
            </p>
          </div>
          {s.goal ? (
            <p className="text-[13.5px] leading-relaxed">
              <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">Objectif · </span>
              {s.goal}
            </p>
          ) : null}
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
            {[
              { k: "Périmètre", v: s.scope },
              { k: "Fait", v: done(s) },
              { k: "Reste", v: s.scope - done(s) },
            ].map((m) => (
              <div key={m.k} className="bg-[var(--surface-1,var(--card))] px-3 py-2.5">
                <dt className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{m.k}</dt>
                <dd className="mt-0.5 text-[18px] font-semibold tabular-nums">
                  {m.v} <span className="text-[11px] font-normal text-muted-foreground">{unit}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[13px] font-medium">Avancement</p>
              {s.remaining?.length && s.status === "active" ? (
                <p className="text-[12px] text-muted-foreground">
                  {pace.late ? `${num(pace.gap)} ${unit} au-dessus de la ligne idéale` : pace.gap === 0 ? "Pile sur la ligne idéale" : `${num(-pace.gap)} ${unit} d'avance`}
                </p>
              ) : null}
            </div>
            <div className="mt-2">
              {s.status === "upcoming" ? (
                <p className="rounded-lg bg-[var(--surface-2,var(--muted))] px-3 py-6 text-center text-[12.5px] text-muted-foreground">Le graphique commence avec le sprint.</p>
              ) : (
                <Burndown sprint={s} todayLabel={todayLabel} />
              )}
            </div>
            <p className="mt-1 flex gap-4 text-[11.5px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="h-0.5 w-4 bg-primary" /> Reste à faire
              </span>
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="h-0 w-4 border-t border-dashed border-muted-foreground" /> Ligne idéale
              </span>
            </p>
          </div>
          {s.byState?.length && totalState ? (
            <div>
              <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-full">
                {s.byState.map((b) => (
                  <span key={b.label} style={{ flex: b.count, background: b.tone === "muted" || !b.tone ? "color-mix(in srgb, var(--foreground) 16%, transparent)" : `var(--${b.tone})` }} />
                ))}
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {s.byState.map((b) => (
                  <li key={b.label} className="flex items-center gap-1.5 text-[12px]">
                    <span aria-hidden="true" className="size-2 rounded-[2px]" style={{ background: b.tone === "muted" || !b.tone ? "color-mix(in srgb, var(--foreground) 16%, transparent)" : `var(--${b.tone})` }} />
                    {b.label} <span className="font-mono text-muted-foreground tabular-nums">{b.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
