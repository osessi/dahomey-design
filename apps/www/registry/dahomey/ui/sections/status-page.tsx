"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { type Check, checkUrl, type Day, history, type Incident, type LiveState, overall, uptime } from "@/components/dahomey/sections/status-core";
import { Eyebrow } from "@/components/dahomey/sections/section-ui";

export type { Incident } from "@/components/dahomey/sections/status-core";

/**
 * A status page that checks for real: each component's address is requested from the browser,
 * timed, and checked again every minute (paused while the tab is hidden). The verdict leads,
 * then the groups, the first one first; each card has its state, its response time and one bar a
 * day, grey before monitoring began and coloured by the incidents you list. Hovering or focusing
 * a bar names its day. Nothing is invented: a day without a record stays grey.
 */

export type StatusTarget = { id: string; name: string; description?: string; url: string; group: string };

export type StatusPageProps = {
  targets: StatusTarget[];
  groups: { id: string; title: string; lead?: string }[];
  incidents?: Incident[];
  /** First monitored day, YYYY-MM-DD. Days before it are grey. Default: today. */
  since?: string;
  /** Bars per component. */
  days?: number;
  /** Seconds between checks. */
  every?: number;
  /** Above this response time (ms), a component is « ralenti ». */
  slowMs?: number;
  className?: string;
};

const STATE: Record<LiveState, { label: string; dot: string }> = {
  operational: { label: "Opérationnel", dot: "bg-[var(--brand-3,#3d9a8b)]" },
  degraded: { label: "Ralenti", dot: "bg-[#e0692b]" },
  outage: { label: "En panne", dot: "bg-destructive" },
  unknown: { label: "Vérification…", dot: "bg-muted-foreground/50" },
};
const BAR: Record<Exclude<Day["state"], null>, string> = { operational: "bg-[var(--brand-3,#3d9a8b)]", degraded: "bg-[#e0692b]", outage: "bg-destructive" };

const HEADLINE = {
  operational: ["Tout", "fonctionne"],
  degraded: ["Certains services sont", "ralentis"],
  outage: ["Un service est", "en panne"],
} as const;

function Pill({ state }: { state: LiveState }) {
  return (
    <span className="inline-flex h-7 shrink-0 items-center gap-2 rounded-md bg-[var(--surface-2,var(--muted))] px-2.5 text-[12.5px] font-medium">
      <span aria-hidden="true" className={cn("size-2 rounded-full", STATE[state].dot, state === "unknown" && "motion-safe:animate-pulse")} />
      {STATE[state].label}
    </span>
  );
}

function DayBars({ days }: { days: Day[] }) {
  const [at, setAt] = useState<number | null>(null);
  const shown = at === null ? null : days[at];
  const line = uptime(days);
  const fmt = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
  return (
    <div className="mt-4">
      <div className="flex h-8 items-stretch gap-[2px]" onPointerLeave={() => setAt(null)} role="group" aria-label={`${days.length} derniers jours${line ? `, disponibilité ${line}` : ""}`}>
        {days.map((d, i) => (
          <span
            key={d.date}
            tabIndex={i === days.length - 1 ? 0 : -1}
            role="img"
            aria-label={`${fmt(d.date)} : ${d.state ? STATE[d.state].label : "pas de relevé"}`}
            onPointerEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            onBlur={() => setAt(null)}
            onKeyDown={(e) => {
              const to = e.key === "ArrowLeft" ? i - 1 : e.key === "ArrowRight" ? i + 1 : -1;
              if (to >= 0 && to < days.length) {
                e.preventDefault();
                ((e.currentTarget.parentElement?.children[to] as HTMLElement | undefined) ?? null)?.focus();
              }
            }}
            className={cn(
              "min-w-0 flex-1 rounded-[2px] outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring",
              d.state ? BAR[d.state] : "bg-[color-mix(in_srgb,var(--foreground)_9%,transparent)]",
              at !== null && at !== i && "opacity-50",
            )}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 font-mono text-[11px] text-muted-foreground tabular-nums">
        <span>{days.length} j</span>
        <span className="truncate text-foreground">{shown ? `${fmt(shown.date)} · ${shown.state ? STATE[shown.state].label : "pas de relevé"}` : line ? `${line} de disponibilité` : "Pas encore de relevé"}</span>
        <span>Aujourd&apos;hui</span>
      </div>
    </div>
  );
}

function Ago({ at }: { at: number | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (at === null) return <span>Première vérification…</span>;
  const s = Math.max(0, Math.round((now - at) / 1000));
  return <span>Vérifié il y a {s < 60 ? `${s} s` : `${Math.round(s / 60)} min`}</span>;
}

export function StatusPage({ targets, groups, incidents = [], since, days = 60, every = 60, slowMs = 1500, className }: StatusPageProps) {
  const [checks, setChecks] = useState<Record<string, Check>>({});
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const [today, setToday] = useState<string | null>(null);

  const run = useCallback(async () => {
    const results = await Promise.all(targets.map(async (t) => [t.id, await checkUrl(t.url, { slowMs })] as const));
    setChecks(Object.fromEntries(results));
    setCheckedAt(Date.now());
    setToday(new Date().toISOString().slice(0, 10));
  }, [targets, slowMs]);

  useEffect(() => {
    const first = window.setTimeout(() => void run(), 0);
    const id = window.setInterval(() => !document.hidden && void run(), every * 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [run, every]);

  const state = (id: string): LiveState => checks[id]?.state ?? "unknown";
  const answered = targets.map((t) => state(t.id)).filter((s) => s !== "unknown");
  const verdict = overall(answered);
  const open = incidents.filter((i) => i.resolved === null);
  const day = today ?? "1970-01-01";
  const [lead, word] = HEADLINE[verdict];

  return (
    <div className={cn("@container w-full", className)} data-testid="status-page">
      <header className="flex flex-col gap-3">
        <Eyebrow>État des services</Eyebrow>
        <h2 className="text-[40px] leading-[1.02] font-light tracking-[-0.04em] @3xl:text-[56px]">
          {checkedAt === null ? (
            "Vérification en cours."
          ) : (
            <>
              {lead} <span className="text-primary">{word}</span>.
            </>
          )}
        </h2>
      </header>

      <div className="mt-7 flex flex-col gap-6 rounded-xl bg-[var(--surface-1,var(--card))] p-6 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:p-8">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className={cn("dh-st-beat size-3.5 shrink-0 rounded-full", checkedAt === null ? STATE.unknown.dot : STATE[verdict].dot)} />
          <div>
            <p className="text-[20px] leading-tight font-medium tracking-[-0.02em] @3xl:text-[22px]" aria-live="polite">
              {checkedAt === null ? "Premier relevé en cours" : verdict === "operational" ? "Tous les services répondent" : verdict === "degraded" ? "Certains services répondent lentement" : "Un service ne répond pas"}
            </p>
            <p className="mt-1 font-mono text-[12px] text-muted-foreground">
              <Ago at={checkedAt} /> · toutes les {every} s
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-6 font-mono">
          {[
            ["Vérifiés", answered.length],
            ["Ralentis", answered.filter((s) => s === "degraded").length],
            ["Incidents", open.length],
          ].map(([label, value]) => (
            <div key={label as string} className="grid gap-1">
              <dt className="text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{label}</dt>
              <dd className="text-[26px] leading-none tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {groups.map((g, gi) => {
        const items = targets.filter((t) => t.group === g.id);
        if (!items.length) return null;
        return (
          <section key={g.id} aria-labelledby={`status-${g.id}`} className="mt-12">
            <h3 id={`status-${g.id}`} className="text-[20px] font-semibold tracking-[-0.02em]">
              {g.title}
            </h3>
            {g.lead ? <p className="mt-1 max-w-[620px] text-[14px] text-muted-foreground">{g.lead}</p> : null}
            <ul className={cn("mt-5 grid gap-2", gi === 0 && items.length > 1 ? "@2xl:grid-cols-2" : items.length > 2 ? "@3xl:grid-cols-3 @2xl:grid-cols-2" : "@2xl:grid-cols-2")}>
              {items.map((t) => {
                const s = state(t.id);
                const ms = checks[t.id]?.ms;
                return (
                  <li key={t.id} className="flex min-w-0 flex-col rounded-xl bg-[var(--surface-1,var(--card))] p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[16px] font-semibold tracking-[-0.01em]">{t.name}</p>
                        {t.description ? <p className="mt-1 text-[13.5px] leading-snug text-muted-foreground">{t.description}</p> : null}
                      </div>
                      <Pill state={s} />
                    </div>
                    <p className="mt-3 font-mono text-[11.5px] text-muted-foreground tabular-nums">{ms != null ? `${ms} ms · ${t.url.replace(/^https?:\/\/[^/]+/, "") || "/"}` : (t.url.replace(/^https?:\/\/[^/]+/, "") || "/")}</p>
                    <div className="mt-auto">
                      <DayBars days={history(t.id, s, day, days, since ?? day, incidents)} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      {incidents.length ? (
        <section aria-labelledby="status-incidents" className="mt-12">
          <h3 id="status-incidents" className="text-[20px] font-semibold tracking-[-0.02em]">
            Incidents
          </h3>
          <ol className="mt-4 grid gap-2">
            {incidents.map((i) => (
              <li key={`${i.title}-${i.started}`} className="rounded-xl bg-[var(--surface-1,var(--card))] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{i.title}</p>
                  <Pill state={i.resolved ? "operational" : i.impact} />
                </div>
                {i.body ? <p className="mt-1.5 text-[14px] text-muted-foreground">{i.body}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <style>{`.dh-st-beat{animation:dh-st-beat 2.4s ease-in-out infinite}@keyframes dh-st-beat{50%{transform:scale(.72)}}@media (prefers-reduced-motion:reduce){.dh-st-beat{animation:none}}`}</style>
    </div>
  );
}
