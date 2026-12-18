"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";
import { addDays, daysUntil, money, termProgress } from "@/components/dahomey/refined/screens-core";

export type ContractVisit = { date: string; label: string; status: "done" | "planned" | "late"; by?: string };
export type Contract = {
  number: string;
  client: string;
  site?: string;
  /** What is maintained: « Climatisation, 6 unités ». */
  subject: string;
  start: string;
  end: string;
  /** Days of notice before the end to stop the renewal. */
  noticeDays?: number;
  autoRenew?: boolean;
  /** Price per period in minor units, and the period. */
  price: number;
  period: "month" | "quarter" | "year";
  currency?: string;
  services: { label: string; included: boolean }[];
  visits: ContractVisit[];
  terminated?: boolean;
};

const TEXT = {
  fr: {
    active: "Actif",
    renew: "À renouveler",
    ended: "Terminé",
    terminated: "Résilié",
    term: "Durée du contrat",
    notice: (d: string) => `Préavis avant le ${d}`,
    auto: "Renouvellement automatique",
    manual: "Renouvellement manuel",
    left: (n: number) => (n === 1 ? "1 jour restant" : `${n} jours restants`),
    visits: "Visites",
    next: "Prochaine visite",
    late: "En retard",
    done: "Faite",
    planned: "Prévue",
    services: "Ce qui est couvert",
    excluded: "non couvert",
    price: "Prix",
    per: { month: "par mois", quarter: "par trimestre", year: "par an" },
    renewAction: "Renouveler",
    terminate: "Résilier",
    schedule: "Planifier une visite",
    madeVisits: (a: number, b: number) => `${a} sur ${b} faites`,
  },
  en: {
    active: "Active",
    renew: "To renew",
    ended: "Ended",
    terminated: "Terminated",
    term: "Contract term",
    notice: (d: string) => `Notice before ${d}`,
    auto: "Renews automatically",
    manual: "Manual renewal",
    left: (n: number) => (n === 1 ? "1 day left" : `${n} days left`),
    visits: "Visits",
    next: "Next visit",
    late: "Late",
    done: "Done",
    planned: "Planned",
    services: "What is covered",
    excluded: "not covered",
    price: "Price",
    per: { month: "per month", quarter: "per quarter", year: "per year" },
    renewAction: "Renew",
    terminate: "Terminate",
    schedule: "Schedule a visit",
    madeVisits: (a: number, b: number) => `${a} of ${b} done`,
  },
};

/** The state of a contract on a day: terminated, ended, to renew (inside the notice window) or active. */
export function contractStatus(c: Pick<Contract, "end" | "noticeDays" | "terminated">, now: Date | string | number): "terminated" | "ended" | "renew" | "active" {
  if (c.terminated) return "terminated";
  const left = daysUntil(c.end, now);
  if (left === 0) return "ended";
  return left <= (c.noticeDays ?? 30) + 30 ? "renew" : "active";
}

/**
 * The page of a maintenance contract: what is maintained and for whom, its status, the term as a
 * line from start to end with today and the notice deadline on it, the price, what is covered,
 * and the visits of the term as a strip of months (done, planned, late) with the next one called
 * out. The actions are yours: renew, terminate, schedule a visit.
 */
export function ContractDetail({
  contract: c,
  now,
  onRenew,
  onTerminate,
  onSchedule,
  locale = "fr",
  className,
}: {
  contract: Contract;
  now?: Date | string | number;
  onRenew?: () => void;
  onTerminate?: () => void;
  onSchedule?: () => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-US";
  const uid = React.useId();
  const today = now ?? Date.now();
  const status = contractStatus(c, today);
  const progress = termProgress(c.start, c.end, today);
  const noticeAt = addDays(c.end, -(c.noticeDays ?? 30));
  const noticePos = termProgress(c.start, c.end, noticeAt);
  const date = (d: Date | string) => new Date(d).toLocaleDateString(tag, { day: "numeric", month: "long", year: "numeric" });
  const short = (d: Date | string) => new Date(d).toLocaleDateString(tag, { day: "numeric", month: "short" });
  const next = c.visits.filter((v) => v.status !== "done").sort((a, b) => a.date.localeCompare(b.date))[0];
  const done = c.visits.filter((v) => v.status === "done").length;

  // The months of the term, each with its visits.
  const months: { key: string; label: string; visits: ContractVisit[] }[] = [];
  const s = new Date(c.start);
  const e = new Date(c.end);
  for (let d = new Date(s.getFullYear(), s.getMonth(), 1); d <= e; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push({ key, label: d.toLocaleDateString(tag, { month: "narrow" }), visits: c.visits.filter((v) => v.date.startsWith(key)) });
  }
  const thisMonth = new Date(today).toISOString().slice(0, 7);

  const pill = {
    active: ["var(--brand-3)", t.active],
    renew: ["var(--primary)", t.renew],
    ended: ["var(--muted-foreground)", t.ended],
    terminated: ["var(--destructive)", t.terminated],
  }[status];

  return (
    <article aria-labelledby={`${uid}-t`} className={cn("@container w-full rounded-xl bg-[var(--surface-1,var(--card))]", className)}>
      <header className="flex flex-wrap items-start gap-3 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-4 sm:p-5">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] text-muted-foreground">{c.number}</p>
          <h3 id={`${uid}-t`} className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em]">
            {c.subject}
          </h3>
          <p className="text-[13px] text-muted-foreground">
            {c.client}
            {c.site ? ` · ${c.site}` : ""}
          </p>
        </div>
        <span
          className="inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 font-mono text-[10.5px] tracking-[0.05em] uppercase"
          style={{ backgroundColor: `color-mix(in oklab, ${pill[0]} 14%, transparent)`, color: `color-mix(in oklab, ${pill[0]}, var(--foreground) 30%)` }}
        >
          <span aria-hidden="true" className="size-1.5 rotate-45" style={{ backgroundColor: pill[0] }} />
          {pill[1]}
        </span>
      </header>

      <div className="grid gap-5 p-4 sm:p-5 @[700px]:grid-cols-[minmax(0,1fr)_260px]">
        <div className="grid min-w-0 content-start gap-5">
          <section aria-labelledby={`${uid}-term`}>
            <div className="flex items-baseline justify-between gap-3">
              <h4 id={`${uid}-term`} className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
                {t.term}
              </h4>
              <span className="font-mono text-[11px] text-muted-foreground">{status === "terminated" || status === "ended" ? "" : t.left(daysUntil(c.end, today))}</span>
            </div>
            <div
              className="relative mt-3 h-2 rounded-full bg-[color-mix(in_srgb,var(--foreground)_9%,transparent)]"
              role="img"
              aria-label={`${date(c.start)} → ${date(c.end)}, ${Math.round(progress * 100)} %`}
            >
              <span className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${progress * 100}%` }} />
              <span aria-hidden="true" className="absolute -top-1.5 h-5 w-px bg-[var(--brand-2)]" style={{ left: `${noticePos * 100}%` }} />
              <span aria-hidden="true" className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-foreground" style={{ left: `${progress * 100}%` }} />
            </div>
            <div className="mt-2 flex justify-between gap-2 font-mono text-[11px] text-muted-foreground">
              <span>{date(c.start)}</span>
              <span>{date(c.end)}</span>
            </div>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-3 w-px bg-[var(--brand-2)]" />
                {t.notice(date(noticeAt))}
              </span>
              <span className="text-muted-foreground">{c.autoRenew ? t.auto : t.manual}</span>
            </p>
          </section>

          <section aria-labelledby={`${uid}-visits`}>
            <div className="flex items-baseline justify-between gap-3">
              <h4 id={`${uid}-visits`} className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
                {t.visits}
              </h4>
              <span className="font-mono text-[11px] text-muted-foreground">{t.madeVisits(done, c.visits.length)}</span>
            </div>
            <ol aria-hidden="true" className="mt-3 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}>
              {months.map((m) => (
                <li key={m.key} className="grid justify-items-center gap-1">
                  <span
                    className={cn(
                      "grid h-8 w-full place-items-center rounded-[4px]",
                      m.key === thisMonth ? "shadow-[inset_0_0_0_1px_var(--foreground)]" : "",
                      "bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]",
                    )}
                  >
                    {m.visits.length ? (
                      <span
                        className="size-2.5 rotate-45"
                        style={
                          m.visits.some((v) => v.status === "late")
                            ? { backgroundColor: "var(--destructive)" }
                            : m.visits.every((v) => v.status === "done")
                              ? { backgroundColor: "var(--primary)" }
                              : { boxShadow: "inset 0 0 0 1.5px var(--primary)" }
                        }
                      />
                    ) : null}
                  </span>
                  <span className={cn("font-mono text-[9.5px] uppercase", m.key === thisMonth ? "text-foreground" : "text-muted-foreground")}>{m.label}</span>
                </li>
              ))}
            </ol>
            <ul className="mt-3 grid gap-1">
              {c.visits
                .slice()
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((v) => (
                  <li
                    key={v.date + v.label}
                    className={cn(
                      "grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-2 rounded-md px-2 py-1.5 text-[12.5px]",
                      v === next && "bg-[var(--surface-2,var(--muted))]",
                    )}
                  >
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{short(v.date)}</span>
                    <span className="truncate">
                      {v.label}
                      {v.by ? <span className="text-muted-foreground"> · {v.by}</span> : null}
                    </span>
                    <span
                      className={cn(
                        "flex items-center gap-1.5 font-mono text-[10px] tracking-[0.04em] uppercase",
                        v.status === "late" ? "text-destructive" : "text-muted-foreground",
                      )}
                    >
                      {v.status === "done" ? <Rosette size={13} /> : null}
                      {v.status === "late" ? t.late : v === next ? t.next : v.status === "done" ? t.done : t.planned}
                    </span>
                  </li>
                ))}
            </ul>
          </section>
        </div>

        <aside className="grid content-start gap-4">
          <div className="rounded-lg bg-[var(--surface-2,var(--muted))] p-3.5">
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.price}</p>
            <p className="mt-1 text-[22px] leading-none font-semibold tracking-[-0.02em] tabular-nums">{money(c.price, c.currency ?? "EUR", tag)}</p>
            <p className="mt-1 text-[12px] text-muted-foreground">{t.per[c.period]}</p>
          </div>
          <div>
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.services}</p>
            <ul className="mt-2 grid gap-1.5">
              {c.services.map((sv) => (
                <li key={sv.label} className={cn("flex items-start gap-2 text-[13px]", !sv.included && "text-muted-foreground")}>
                  <span aria-hidden="true" className={cn("mt-[5px] size-2 shrink-0 rotate-45", sv.included ? "bg-primary" : "shadow-[inset_0_0_0_1px_var(--muted-foreground)]")} />
                  <span>
                    {sv.label}
                    {!sv.included ? <span className="sr-only">, {t.excluded}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {onRenew || onTerminate || onSchedule ? (
            <div className="grid gap-1.5">
              {onRenew && status !== "terminated" ? (
                <button type="button" onClick={onRenew} className={cn("h-9 rounded-lg bg-primary text-[13px] font-medium text-primary-foreground", FOCUS)}>
                  {t.renewAction}
                </button>
              ) : null}
              {onSchedule && status !== "terminated" ? (
                <button type="button" onClick={onSchedule} className={cn("h-9 rounded-lg bg-[var(--surface-2,var(--muted))] text-[13px] font-medium", FOCUS)}>
                  {t.schedule}
                </button>
              ) : null}
              {onTerminate && status !== "terminated" ? (
                <button
                  type="button"
                  onClick={onTerminate}
                  className={cn("h-9 rounded-lg text-[13px] text-destructive hover:bg-[color-mix(in_srgb,var(--destructive)_10%,transparent)]", FOCUS)}
                >
                  {t.terminate}
                </button>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>
    </article>
  );
}
