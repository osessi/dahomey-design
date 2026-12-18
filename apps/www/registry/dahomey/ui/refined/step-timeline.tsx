"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";

export type TimelineStepStatus = "done" | "current" | "upcoming" | "blocked";

export type TimelineStep = {
  id: string;
  title: string;
  status: TimelineStepStatus;
  icon?: React.ReactNode;
  /** « 12 mars », « Avant le 30 avril ». */
  date?: string;
  description?: string;
  /** Checklist under the step; a done item shows the rosette. */
  tasks?: { label: string; done?: boolean }[];
  /** Buttons for the current step: « Envoyer la convocation ». */
  actions?: { label: string; onClick: () => void; primary?: boolean }[];
  /** Why it is blocked. */
  blocker?: string;
};

const TEXT = {
  fr: {
    status: { done: "Terminé", current: "En cours", upcoming: "À venir", blocked: "Bloqué" },
    details: "Détails",
    hide: "Masquer",
    progress: (d: number, n: number) => `${d} étapes sur ${n} terminées`,
    of: "sur",
  },
  en: {
    status: { done: "Done", current: "In progress", upcoming: "Upcoming", blocked: "Blocked" },
    details: "Details",
    hide: "Hide",
    progress: (d: number, n: number) => `${d} of ${n} steps done`,
    of: "of",
  },
};

/**
 * A path in steps, top to bottom, on a rail: each step has a node (rosette when done, the icon
 * ringed in the theme colour when current, a hairline ring ahead, a struck diamond when
 * blocked), its title, date and status word. The current step opens with its description,
 * checklist and actions; the others open on demand (a disclosure button). The rail is filled
 * up to the current step.
 */
export function StepTimeline({ steps, title, locale = "fr", className }: { steps: TimelineStep[]; title?: string; locale?: "fr" | "en"; className?: string }) {
  const t = TEXT[locale];
  const [open, setOpen] = React.useState<Set<string>>(() => new Set(steps.filter((s) => s.status === "current" || s.status === "blocked").map((s) => s.id)));
  const done = steps.filter((s) => s.status === "done").length;
  const id = React.useId();

  const toggle = (sid: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(sid)) next.delete(sid);
      else next.add(sid);
      return next;
    });

  return (
    <div className={cn("text-foreground", className)}>
      {title ? (
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h3>
          <span className="font-mono text-[11px] text-muted-foreground">{t.progress(done, steps.length)}</span>
        </div>
      ) : null}
      <ol className="relative">
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          const expanded = open.has(s.id);
          const hasMore = !!(s.description || s.tasks?.length || s.actions?.length || s.blocker);
          const filled = s.status === "done";
          return (
            <li key={s.id} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-x-3.5 pb-5 last:pb-0">
              {!last ? (
                <span aria-hidden="true" className={cn("absolute top-8 bottom-0 left-[15.5px] w-px", filled ? "bg-primary" : "bg-[color-mix(in_srgb,var(--foreground)_14%,transparent)]")} />
              ) : null}
              <span aria-hidden="true" className="relative z-[1] grid size-8 place-items-center">
                {s.status === "done" ? (
                  <Rosette size={26} />
                ) : s.status === "current" ? (
                  <span className="grid size-8 place-items-center rounded-full bg-[var(--surface-1,var(--card))] text-primary shadow-[inset_0_0_0_1.5px_var(--primary)] [&_svg]:size-4">
                    {s.icon ?? <span className="size-2 rounded-full bg-primary" />}
                  </span>
                ) : s.status === "blocked" ? (
                  <span className="grid size-8 place-items-center rounded-full bg-[var(--surface-1,var(--card))] text-destructive shadow-[inset_0_0_0_1.5px_var(--destructive)]">
                    <svg viewBox="0 0 16 16" className="size-3.5">
                      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                ) : (
                  <span className="grid size-8 place-items-center rounded-full bg-[var(--surface-1,var(--card))] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_20%,transparent)] [&_svg]:size-4">
                    {s.icon ?? <span className="font-mono text-[11px]">{i + 1}</span>}
                  </span>
                )}
              </span>
              <div className="min-w-0 pt-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h4 className={cn("text-[14px] leading-snug font-semibold tracking-[-0.01em]", s.status === "upcoming" && "font-medium text-muted-foreground")}>
                    <span className="sr-only">
                      {i + 1} {t.of} {steps.length},{" "}
                    </span>
                    {s.title}
                  </h4>
                  <span
                    className={cn("font-mono text-[10px] tracking-[0.08em] uppercase", s.status === "current" ? "text-primary" : s.status === "blocked" ? "text-destructive" : "text-muted-foreground")}
                  >
                    {t.status[s.status]}
                  </span>
                  {s.date ? <span className="font-mono text-[11px] text-muted-foreground">{s.date}</span> : null}
                  {hasMore ? (
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={`${id}-${s.id}`}
                      onClick={() => toggle(s.id)}
                      className={cn("ml-auto flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] text-muted-foreground hover:text-foreground", FOCUS)}
                    >
                      {expanded ? t.hide : t.details}
                      <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3 transition-transform motion-reduce:transition-none", expanded && "rotate-180")}>
                        <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  ) : null}
                </div>
                {hasMore ? (
                  <div id={`${id}-${s.id}`} hidden={!expanded} className="mt-2 grid gap-2.5">
                    {s.blocker ? <p className="text-[12.5px] leading-relaxed text-destructive">{s.blocker}</p> : null}
                    {s.description ? <p className="text-[13px] leading-relaxed text-muted-foreground">{s.description}</p> : null}
                    {s.tasks?.length ? (
                      <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
                        {s.tasks.map((task) => (
                          <li
                            key={task.label}
                            className={cn(
                              "flex items-center gap-2 text-[12.5px]",
                              task.done ? "text-muted-foreground line-through decoration-[color-mix(in_srgb,var(--foreground)_30%,transparent)]" : "",
                            )}
                          >
                            {task.done ? <Rosette size={13} /> : <span aria-hidden="true" className="mx-[2.5px] size-2 rotate-45 shadow-[inset_0_0_0_1.2px_currentColor] text-muted-foreground" />}
                            <span className="sr-only">{task.done ? t.status.done : t.status.upcoming} :</span>
                            {task.label}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {s.actions?.length ? (
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {s.actions.map((a) => (
                          <button
                            key={a.label}
                            type="button"
                            onClick={a.onClick}
                            className={cn(
                              "h-8 rounded-lg px-3 text-[12.5px] font-medium",
                              a.primary
                                ? "bg-primary text-primary-foreground hover:opacity-90"
                                : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] hover:bg-[var(--surface-2,var(--muted))]",
                              FOCUS,
                            )}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
