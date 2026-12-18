"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { clockTime, dayLabel, groupByDay, type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Initials, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type TimelineEvent = {
  id: string;
  /** ISO date and time. */
  at: string;
  /** One of the `types` keys. */
  type: string;
  title: string;
  /** Who did it, when someone did. */
  actor?: string;
  /** What opens under the title: details, a diff, a note. */
  detail?: React.ReactNode;
  /** Short facts in mono on the right: « 3 fichiers », « +1 450 € ». */
  meta?: string;
};

export type TimelineType = { label: string; /** A theme colour: var(--primary), var(--brand-2)… */ color?: string };

const TEXT = {
  fr: { filter: "Filtrer par type", all: "Tout", empty: "Aucun évènement pour ce filtre.", more: "Détails", count: (n: number) => `${n} évènement${n > 1 ? "s" : ""}`, by: "par", isNew: "Nouveau" },
  en: { filter: "Filter by type", all: "All", empty: "No event for this filter.", more: "Details", count: (n: number) => `${n} event${n > 1 ? "s" : ""}`, by: "by", isNew: "New" },
};

/**
 * A timeline of events grouped by day (today, yesterday, then the date): a rail with a mark per
 * event in its type's colour, the time in mono, who did it, and details that open in place. Type
 * chips filter the list and give each type's count. Events added later slide in at the top and
 * carry « Nouveau » until the list is read. Each row with details is a disclosure button.
 */
export function EventTimeline({
  events,
  types,
  now = Date.now(),
  locale = "fr",
  label = "Journal",
  className,
}: {
  events: TimelineEvent[];
  types: Record<string, TimelineType>;
  /** The moment « today » is counted from. */
  now?: Date | number;
  locale?: Locale;
  label?: string;
  className?: string;
}) {
  const t = TEXT[locale];
  const reduced = useReducedMotionPref();
  const [hidden, setHidden] = React.useState<Set<string>>(new Set());
  const [open, setOpen] = React.useState<Set<string>>(new Set());
  const firstIds = React.useRef<Set<string> | null>(null);
  if (firstIds.current === null) firstIds.current = new Set(events.map((e) => e.id));
  const fresh = (id: string) => !firstIds.current!.has(id);

  const visible = events.filter((e) => !hidden.has(e.type));
  const groups = groupByDay(visible);
  const counts = new Map<string, number>();
  for (const e of events) counts.set(e.type, (counts.get(e.type) ?? 0) + 1);

  const toggleType = (type: string) =>
    setHidden((h) => {
      const next = new Set(h);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  const toggleOpen = (id: string) =>
    setOpen((o) => {
      const next = new Set(o);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section aria-label={label} className={cn("grid gap-5 text-foreground", className)}>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.filter}>
        <button
          type="button"
          aria-pressed={hidden.size === 0}
          onClick={() => setHidden(new Set())}
          className={cn("h-7 rounded-md px-2.5 text-[12.5px] transition-colors", hidden.size === 0 ? "bg-foreground text-background" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:text-foreground", FOCUS)}
        >
          {t.all}
        </button>
        {Object.entries(types).map(([key, type]) => {
          const on = !hidden.has(key);
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => toggleType(key)}
              className={cn("flex h-7 items-center gap-2 rounded-md px-2.5 text-[12.5px] transition-colors", on ? "bg-[var(--surface-2,var(--muted))] text-foreground" : "text-muted-foreground line-through decoration-[color-mix(in_srgb,var(--foreground)_30%,transparent)] hover:text-foreground", FOCUS)}
            >
              <span aria-hidden="true" className="size-[7px] rotate-45" style={{ background: on ? (type.color ?? "var(--primary)") : "transparent", boxShadow: `inset 0 0 0 1px ${type.color ?? "var(--primary)"}` }} />
              {type.label}
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{counts.get(key) ?? 0}</span>
            </button>
          );
        })}
        <span aria-live="polite" className="ml-auto font-mono text-[11px] text-muted-foreground">
          {t.count(visible.length)}
        </span>
      </div>

      {groups.length === 0 ? <p className="rounded-lg bg-[var(--surface-1,var(--card))] px-4 py-8 text-center text-[13.5px] text-muted-foreground">{t.empty}</p> : null}

      {groups.map((g) => (
        <div key={g.key} className="grid gap-1">
          <h3 className="sticky top-0 z-10 flex items-center gap-3 bg-background py-1.5 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
            {dayLabel(g.items[0].at, now, locale)}
            <span aria-hidden="true" className="h-px flex-1 bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]" />
          </h3>
          <ol className="relative grid">
            {/* The rail. */}
            <span aria-hidden="true" className="absolute top-3 bottom-3 left-[63.5px] w-px bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]" />
            <AnimatePresence initial={false}>
              {g.items.map((e) => {
                const type = types[e.type];
                const color = type?.color ?? "var(--primary)";
                const isOpen = open.has(e.id);
                const body = (
                  <>
                    <span className="pt-px font-mono text-[11.5px] text-muted-foreground tabular-nums">
                      <time dateTime={e.at}>{clockTime(e.at, locale)}</time>
                    </span>
                    <span aria-hidden="true" className="relative z-[1] mt-[5px] grid size-[9px] place-items-center justify-self-center rotate-45 bg-background" style={{ boxShadow: `inset 0 0 0 1.5px ${color}` }}>
                      <span className="size-[3px]" style={{ background: color }} />
                    </span>
                    <span className="grid min-w-0 gap-0.5">
                      <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                        <span className="text-[14px] leading-snug font-medium">{e.title}</span>
                        {fresh(e.id) ? <span className="font-mono text-[10px] tracking-[0.06em] text-primary uppercase">{t.isNew}</span> : null}
                      </span>
                      <span className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                        <span className="text-[11.5px]" style={{ color }}>
                          {type?.label ?? e.type}
                        </span>
                        {e.actor ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <Initials name={e.actor} size={16} />
                            <span className="truncate">{e.actor}</span>
                          </>
                        ) : null}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 pt-px font-mono text-[11px] text-muted-foreground tabular-nums">
                      {e.meta}
                      {e.detail ? (
                        <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3 transition-transform motion-reduce:transition-none", isOpen && "rotate-180")}>
                          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : null}
                    </span>
                  </>
                );
                const row = "grid w-full grid-cols-[44px_32px_minmax(0,1fr)_auto] items-start gap-x-0 rounded-lg px-1 py-2.5 text-left";
                return (
                  <motion.li
                    key={e.id}
                    layout={reduced ? false : "position"}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduced ? 0.15 : 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    {e.detail ? (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`${e.id}-detail`}
                        onClick={() => toggleOpen(e.id)}
                        className={cn(row, "transition-colors hover:bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)]", FOCUS)}
                      >
                        {body}
                      </button>
                    ) : (
                      <div className={row}>{body}</div>
                    )}
                    {e.detail ? (
                      <div id={`${e.id}-detail`} hidden={!isOpen} className="mb-2 ml-[80px] rounded-lg bg-[var(--surface-1,var(--card))] px-3.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
                        {e.detail}
                      </div>
                    ) : null}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        </div>
      ))}
    </section>
  );
}
