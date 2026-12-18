"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Initials, Rosette } from "@/components/dahomey/refined/refined-ui";
import { addDays, daysUntil } from "@/components/dahomey/refined/screens-core";

const TEXT = {
  fr: {
    title: "Prolonger l'essai",
    ends: "Fin de l'essai",
    left: (n: number) => (n === 0 ? "terminé" : n === 1 ? "1 jour restant" : `${n} jours restants`),
    by: "Prolonger de",
    days: (n: number) => (n === 1 ? "1 jour" : `${n} jours`),
    reason: "Motif (visible dans l'historique)",
    placeholder: "Ex. : démo à l'équipe le 8, en attente du bon de commande",
    newEnd: "Nouvelle fin",
    confirm: "Prolonger",
    done: (d: string) => `Essai prolongé jusqu'au ${d}`,
    undo: "Annuler",
    history: "Prolongations",
    max: (n: number) => `Au plus ${n} jours au total`,
  },
  en: {
    title: "Extend the trial",
    ends: "Trial ends",
    left: (n: number) => (n === 0 ? "over" : n === 1 ? "1 day left" : `${n} days left`),
    by: "Extend by",
    days: (n: number) => (n === 1 ? "1 day" : `${n} days`),
    reason: "Reason (kept in the history)",
    placeholder: "E.g. team demo on the 8th, waiting for the purchase order",
    newEnd: "New end",
    confirm: "Extend",
    done: (d: string) => `Trial extended to ${d}`,
    undo: "Undo",
    history: "Extensions",
    max: (n: number) => `At most ${n} days in total`,
  },
};

export type Extension = { days: number; reason: string; at: string; by?: string };

/**
 * The back-office card that extends an account's trial: the account and its plan, the end date
 * with a gauge of the days left, a choice of 7, 14 or 30 days (a radio group), a reason kept in
 * the history, and the new end date before you confirm. Past extensions are listed; a ceiling
 * (`maxExtraDays`) greys out the choices that would pass it. The confirmation is announced.
 */
export function TrialExtension({
  account,
  plan,
  endsAt,
  totalDays = 14,
  now,
  options = [7, 14, 30],
  history = [],
  maxExtraDays,
  onExtend,
  locale = "fr",
  className,
}: {
  account: string;
  plan?: string;
  endsAt: Date | string | number;
  /** The trial's length, for the gauge. */
  totalDays?: number;
  now?: Date | string | number;
  options?: number[];
  history?: Extension[];
  /** The most extra days an account may get in total. */
  maxExtraDays?: number;
  onExtend?: (e: { days: number; reason: string; endsAt: Date }) => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-US";
  const id = React.useId();
  const today = now ?? Date.now();
  const used = history.reduce((a, h) => a + h.days, 0);
  const room = maxExtraDays === undefined ? Infinity : maxExtraDays - used;
  const [days, setDays] = React.useState(() => options.find((o) => o <= room) ?? 0);
  const [reason, setReason] = React.useState("");
  const [done, setDone] = React.useState<Date | null>(null);
  const radios = React.useRef<(HTMLButtonElement | null)[]>([]);

  const end = done ?? new Date(endsAt);
  const left = daysUntil(end, today);
  const next = addDays(Math.max(new Date(endsAt).getTime(), new Date(today).getTime()), days);
  const date = (d: Date) => d.toLocaleDateString(tag, { day: "numeric", month: "long", year: "numeric" });
  const gauge = Math.min(1, left / Math.max(1, totalDays));

  const onRadioKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    for (let k = 1; k <= options.length; k++) {
      const j = (i + dir * k + options.length) % options.length;
      if (options[j] <= room) {
        setDays(options[j]);
        radios.current[j]?.focus();
        return;
      }
    }
  };

  return (
    <section aria-labelledby={`${id}-t`} className={cn("w-full max-w-[460px] rounded-xl bg-[var(--surface-1,var(--card))] p-4 sm:p-5", className)}>
      <div className="flex items-center gap-3">
        <Initials name={account} size={36} />
        <div className="min-w-0 flex-1">
          <h3 id={`${id}-t`} className="truncate text-[15px] font-semibold">
            {t.title} · {account}
          </h3>
          {plan ? <p className="font-mono text-[11px] text-muted-foreground">{plan}</p> : null}
        </div>
      </div>

      <div className="mt-4 rounded-lg bg-[var(--surface-2,var(--muted))] p-3">
        <div className="flex items-baseline justify-between gap-3 text-[13px]">
          <span className="text-muted-foreground">{t.ends}</span>
          <span className="font-medium">{date(end)}</span>
        </div>
        <div aria-hidden="true" className="mt-2 flex gap-[2px]">
          {Array.from({ length: 20 }, (_, i) => (
            <span
              key={i}
              className="h-1.5 flex-1 rounded-[1px]"
              style={{
                backgroundColor: i < Math.round(gauge * 20) ? (left <= 3 ? "var(--destructive)" : "var(--primary)") : "color-mix(in srgb, var(--foreground) 10%, transparent)",
              }}
            />
          ))}
        </div>
        <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">{t.left(left)}</p>
      </div>

      {done ? (
        <p role="status" className="mt-4 flex items-center gap-2 text-[14px] font-medium">
          <Rosette size={18} />
          {t.done(date(done))}
          <button
            type="button"
            onClick={() => setDone(null)}
            className={cn("ml-auto rounded-md px-2 py-1 text-[12.5px] font-normal text-muted-foreground hover:text-foreground", FOCUS)}
          >
            {t.undo}
          </button>
        </p>
      ) : (
        <form
          className="mt-4 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!days) return;
            onExtend?.({ days, reason: reason.trim(), endsAt: next });
            setDone(next);
            setReason("");
          }}
        >
          <div>
            <p id={`${id}-by`} className="mb-1.5 text-[13px] font-medium">
              {t.by}
            </p>
            <div role="radiogroup" aria-labelledby={`${id}-by`} className="grid grid-cols-3 gap-1 rounded-lg bg-[var(--surface-2,var(--muted))] p-1">
              {options.map((o, i) => {
                const blocked = o > room;
                const on = o === days;
                return (
                  <button
                    key={o}
                    ref={(el) => {
                      radios.current[i] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-disabled={blocked || undefined}
                    tabIndex={on ? 0 : -1}
                    onClick={() => !blocked && setDays(o)}
                    onKeyDown={(e) => onRadioKey(e, i)}
                    className={cn(
                      "h-8 rounded-md text-[13px] font-medium transition-colors motion-reduce:transition-none",
                      FOCUS,
                      on
                        ? "bg-[var(--surface-1,var(--card))] text-foreground shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]"
                        : "text-muted-foreground hover:text-foreground",
                      blocked && "cursor-not-allowed opacity-40 hover:text-muted-foreground",
                    )}
                  >
                    +{t.days(o)}
                  </button>
                );
              })}
            </div>
            {maxExtraDays !== undefined ? <p className="mt-1 font-mono text-[10.5px] text-muted-foreground">{t.max(maxExtraDays)}</p> : null}
          </div>
          <label className="grid gap-1.5 text-[13px] font-medium">
            {t.reason}
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              placeholder={t.placeholder}
              className="resize-none rounded-lg bg-[var(--surface-2,var(--muted))] px-3 py-2 text-[13.5px] font-normal outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <div className="flex items-center justify-between gap-3 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-3">
            <p className="text-[13px]">
              <span className="text-muted-foreground">{t.newEnd} : </span>
              <span className="font-medium">{days ? date(next) : "—"}</span>
            </p>
            <button type="submit" disabled={!days} className={cn("h-9 rounded-lg bg-primary px-4 text-[13.5px] font-medium text-primary-foreground disabled:opacity-50", FOCUS)}>
              {t.confirm}
            </button>
          </div>
        </form>
      )}

      {history.length ? (
        <div className="mt-4 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-3">
          <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.history}</p>
          <ul className="mt-2 grid gap-1.5">
            {history.map((h, i) => (
              <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-[12.5px]">
                <span className="font-mono text-muted-foreground tabular-nums">
                  +{h.days} {locale === "fr" ? "j" : "d"}
                </span>
                <span className="truncate">
                  {h.reason}
                  <span className="text-muted-foreground">
                    {" "}
                    · {h.at}
                    {h.by ? ` · ${h.by}` : ""}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
