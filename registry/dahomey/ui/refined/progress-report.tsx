"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Initials, Rosette } from "@/components/dahomey/refined/refined-ui";

export type ReportSubject = {
  name: string;
  /** Scores over the periods, oldest first; the last one is this period's. */
  scores: number[];
  /** The class average this period. */
  average?: number;
  /** Skills of the subject, each 0..1. */
  skills?: { name: string; level: number }[];
  comment?: string;
};

const TEXT = {
  fr: {
    period: "Période",
    subject: "Matière",
    score: "Note",
    trend: "Évolution",
    avg: "Moyenne de classe",
    overall: "Moyenne générale",
    attendance: "Assiduité",
    absences: (n: number) => (n === 0 ? "aucune absence" : n === 1 ? "1 absence" : `${n} absences`),
    late: (n: number) => (n === 1 ? "1 retard" : `${n} retards`),
    skills: "Compétences",
    comment: "Appréciation",
    up: "en hausse",
    down: "en baisse",
    flat: "stable",
    strengths: "Points forts",
    progress: "À travailler",
    print: "Imprimer",
  },
  en: {
    period: "Term",
    subject: "Subject",
    score: "Score",
    trend: "Trend",
    avg: "Class average",
    overall: "Overall average",
    attendance: "Attendance",
    absences: (n: number) => (n === 0 ? "no absence" : n === 1 ? "1 absence" : `${n} absences`),
    late: (n: number) => (n === 1 ? "1 late" : `${n} late`),
    skills: "Skills",
    comment: "Comment",
    up: "rising",
    down: "falling",
    flat: "steady",
    strengths: "Strengths",
    progress: "To work on",
    print: "Print",
  },
};

const fmt = (n: number, locale: "fr" | "en") => n.toLocaleString(locale === "fr" ? "fr-FR" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** The mean of the last scores, ignoring subjects without any. */
export function overallAverage(subjects: ReportSubject[]): number {
  const last = subjects.map((s) => s.scores[s.scores.length - 1]).filter((v): v is number => typeof v === "number");
  return last.length ? last.reduce((a, b) => a + b, 0) / last.length : 0;
}

/**
 * A pupil's progress report, made to be read on screen and printed: the pupil and the period, the
 * overall average against the last period, one row per subject (this period's score, a small
 * line of the past periods, the class average as a tick on a bar, the teacher's comment), the
 * strongest and weakest skills, attendance and the head teacher's note. Scores are on `scale`
 * (20 by default). A table for the subjects, with header cells; the trend is said in words.
 */
export function ProgressReport({
  pupil,
  group,
  period,
  subjects,
  scale = 20,
  attendance,
  note,
  signedBy,
  locale = "fr",
  className,
}: {
  pupil: string;
  /** The class or group: « 4e B ». */
  group?: string;
  period: string;
  subjects: ReportSubject[];
  scale?: number;
  attendance?: { absences: number; late?: number };
  /** The head teacher's note, at the end. */
  note?: string;
  signedBy?: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const overall = overallAverage(subjects);
  const before = (() => {
    const prev = subjects.map((s) => s.scores[s.scores.length - 2]).filter((v): v is number => typeof v === "number");
    return prev.length ? prev.reduce((a, b) => a + b, 0) / prev.length : null;
  })();
  const skills = subjects.flatMap((s) => (s.skills ?? []).map((k) => ({ ...k, subject: s.name }))).sort((a, b) => b.level - a.level);
  const strengths = skills.slice(0, 3);
  const weak = skills.length > 3 ? skills.slice(-2).reverse() : [];

  return (
    <article
      aria-label={`${pupil}, ${period}`}
      className={cn("@container w-full rounded-xl bg-[var(--surface-1,var(--card))] p-4 sm:p-6 print:bg-white print:text-black", className)}
    >
      <header className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 @[460px]:grid-cols-[44px_minmax(0,1fr)_auto]">
        <Initials name={pupil} size={44} />
        <div className="min-w-0">
          <h3 className="text-[19px] font-semibold tracking-[-0.02em]">{pupil}</h3>
          <p className="font-mono text-[11px] tracking-[0.02em] text-muted-foreground">
            {group ? `${group} · ` : ""}
            {period}
          </p>
        </div>
        <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-3 rounded-lg bg-[var(--surface-2,var(--muted))] px-3 py-2 @[460px]:col-span-1 @[460px]:block @[460px]:bg-transparent @[460px]:p-0 @[460px]:text-right">
          <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.overall}</p>
          <p className="flex items-baseline gap-1.5 @[460px]:justify-end">
            <span className="text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{fmt(overall, locale)}</span>
            <span className="font-mono text-[12px] text-muted-foreground">/ {scale}</span>
          </p>
          {before !== null ? <Delta value={overall - before} locale={locale} /> : null}
        </div>
      </header>

      <div className="mt-5">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
              <th scope="col" className="py-2 pr-3 font-normal">
                {t.subject}
              </th>
              <th scope="col" className="w-[64px] py-2 pr-3 text-right font-normal">
                {t.score}
              </th>
              <th scope="col" className="w-[28%] py-2 pr-3 font-normal">
                {t.avg}
              </th>
              <th scope="col" className="hidden w-[84px] py-2 font-normal @[460px]:table-cell">
                {t.trend}
              </th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((s) => {
              const score = s.scores[s.scores.length - 1] ?? 0;
              const prev = s.scores[s.scores.length - 2];
              const dir = prev === undefined || Math.abs(score - prev) < 0.25 ? "flat" : score > prev ? "up" : "down";
              return (
                <tr key={s.name} className="border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] align-top">
                  <th scope="row" className="py-3 pr-3 font-normal">
                    <span className="block text-[14px] font-medium">{s.name}</span>
                    {s.comment ? <span className="mt-0.5 block max-w-[46ch] text-[12.5px] leading-snug text-muted-foreground">{s.comment}</span> : null}
                  </th>
                  <td className="py-3 pr-3 text-right font-mono text-[15px] font-medium tabular-nums">
                    {fmt(score, locale)}
                    <span className="sr-only">, {t[dir]}</span>
                  </td>
                  <td className="py-3 pr-3">
                    <ScoreBar score={score} average={s.average} scale={scale} />
                    {s.average !== undefined ? <span className="mt-1 block font-mono text-[10.5px] text-muted-foreground tabular-nums">{fmt(s.average, locale)}</span> : null}
                  </td>
                  <td className="hidden py-3 @[460px]:table-cell">
                    <Spark values={s.scores} scale={scale} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {skills.length || attendance ? (
        <div className="mt-5 grid gap-4 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-4 @[560px]:grid-cols-3">
          {strengths.length ? <SkillList title={t.strengths} items={strengths} good /> : null}
          {weak.length ? <SkillList title={t.progress} items={weak} /> : null}
          {attendance ? (
            <div>
              <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.attendance}</p>
              <p className="mt-2 flex items-center gap-2 text-[14px]">
                {attendance.absences === 0 ? <Rosette size={16} /> : null}
                {t.absences(attendance.absences)}
              </p>
              {attendance.late ? <p className="text-[13px] text-muted-foreground">{t.late(attendance.late)}</p> : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {note ? (
        <footer className="mt-5 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-4">
          <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.comment}</p>
          <p className="mt-1.5 text-[14px] leading-relaxed">{note}</p>
          {signedBy ? <p className="mt-2 text-right text-[13px] text-muted-foreground italic">{signedBy}</p> : null}
        </footer>
      ) : null}
    </article>
  );
}

function Delta({ value, locale }: { value: number; locale: "fr" | "en" }) {
  const up = value >= 0;
  return (
    <p className={cn("font-mono text-[11px] tabular-nums", up ? "text-[color-mix(in_oklab,var(--brand-3),var(--foreground)_25%)]" : "text-destructive")}>
      {up ? "+" : "−"}
      {fmt(Math.abs(value), locale)}
    </p>
  );
}

function ScoreBar({ score, average, scale }: { score: number; average?: number; scale: number }) {
  return (
    <span aria-hidden="true" className="relative mt-1.5 block h-1.5 rounded-full bg-[color-mix(in_srgb,var(--foreground)_9%,transparent)]">
      <span className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${(score / scale) * 100}%` }} />
      {average !== undefined ? <span className="absolute -top-1 h-3.5 w-[2px] rounded-full bg-foreground" style={{ left: `calc(${(average / scale) * 100}% - 1px)` }} /> : null}
    </span>
  );
}

function Spark({ values, scale }: { values: number[]; scale: number }) {
  const W = 72;
  const H = 22;
  if (values.length < 2) return null;
  // The line spans the pupil's own range (at least two points of the scale), so a change shows.
  const lo = Math.max(0, Math.min(...values) - 1);
  const hi = Math.min(scale, Math.max(Math.max(...values) + 1, lo + 2));
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (W - 4) + 2, H - 2 - ((v - lo) / (hi - lo)) * (H - 4)] as const);
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true" className="mt-0.5 overflow-visible">
      <polyline
        points={pts.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="color-mix(in srgb, var(--foreground) 40%, transparent)"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r="2.5" fill="var(--primary)" />
    </svg>
  );
}

function SkillList({ title, items, good }: { title: string; items: { name: string; level: number; subject: string }[]; good?: boolean }) {
  return (
    <div>
      <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{title}</p>
      <ul className="mt-2 grid gap-2">
        {items.map((k) => (
          <li key={`${k.subject}-${k.name}`} className="grid gap-1">
            <span className="flex justify-between gap-2 text-[13px]">
              <span className="truncate">{k.name}</span>
              <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">{Math.round(k.level * 100)} %</span>
            </span>
            <span aria-hidden="true" className="flex gap-[2px]">
              {Array.from({ length: 10 }, (_, i) => (
                <span
                  key={i}
                  className="h-1 flex-1 rounded-[1px]"
                  style={{
                    backgroundColor:
                      i < Math.round(k.level * 10) ? (good ? "var(--primary)" : "var(--muted-foreground)") : "color-mix(in srgb, var(--foreground) 10%, transparent)",
                  }}
                />
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
