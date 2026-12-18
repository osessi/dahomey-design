/*
 * What is left to do to get started, with the progress. Four states, each with its mark:
 * done (the rosette), current (lifted, its action shown), pending (its number) and optional
 * (a dashed ring, not counted in the progress). The bar fills as steps are done; once every
 * required step is, the card says so and can be dismissed. It folds to its header, and a
 * `compact` variant fits one line of a dashboard. Kind tone: no red for an unfinished start.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { progressOf, type StepStatus } from "@/components/dahomey/app/app-core";
import { GHOST, ICON_BUTTON, Icon, Rosette } from "@/components/dahomey/app/app-ui";

export type SetupItem = {
  id: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  status: StepStatus;
  /** A link or a button, shown on the current step. */
  action?: React.ReactNode;
};

export type SetupChecklistLabels = {
  count: (done: number, total: number) => string;
  status: Record<StepStatus, string>;
  progress: string;
  complete: string;
  completeHint: string;
  dismiss: string;
  fold: string;
  unfold: string;
};

const LABELS: SetupChecklistLabels = {
  count: (d, t) => `${d} sur ${t}`,
  status: { done: "Fait", current: "En cours", pending: "À venir", optional: "Facultatif" },
  progress: "Progression de la mise en route",
  complete: "Tout est prêt",
  completeHint: "Ton espace est configuré. Tu peux masquer cette liste.",
  dismiss: "Masquer",
  fold: "Replier la liste",
  unfold: "Déplier la liste",
};

export type SetupChecklistProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  items: SetupItem[];
  /** The main action under the list, or at the end of the compact line. */
  action?: React.ReactNode;
  /** One line: title, count, bar and action. */
  compact?: boolean;
  /** Shows « Masquer » once every required step is done. */
  onDismiss?: () => void;
  /** Lets the list fold to its header. */
  collapsible?: boolean;
  defaultOpen?: boolean;
  labels?: Partial<SetupChecklistLabels>;
  className?: string;
};

function Bar({ ratio, done, total, label }: { ratio: number; done: number; total: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
      <div className="h-full rounded-full bg-primary transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none" style={{ width: `${Math.round(ratio * 100)}%` }} />
    </div>
  );
}

function Mark({ status, index }: { status: StepStatus; index: number }) {
  if (status === "done") return <Rosette size={22} animate />;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-[22px] shrink-0 place-items-center rounded-full font-mono text-[11px] font-medium tabular-nums",
        status === "current" && "bg-primary text-primary-foreground",
        status === "pending" && "bg-surface-3 text-muted-foreground",
        status === "optional" && "text-muted-foreground outline-1 outline-offset-[-1px] outline-dashed outline-[var(--faint,var(--muted-foreground))]",
      )}
    >
      {status === "optional" ? "" : index + 1}
    </span>
  );
}

export function SetupChecklist({ title, description, items, action, compact = false, onDismiss, collapsible = false, defaultOpen = true, labels: labelsProp, className }: SetupChecklistProps) {
  const labels = { ...LABELS, ...labelsProp, status: { ...LABELS.status, ...labelsProp?.status } };
  const { done, total, ratio, complete } = progressOf(items);
  const [open, setOpen] = React.useState(defaultOpen);
  const listId = React.useId();

  if (compact)
    return (
      <section data-slot="setup-checklist" data-compact="" className={cn("grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl bg-surface-1 px-4 py-3", className)}>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 text-[13.5px] font-semibold">
              {complete && <Rosette size={16} />}
              <span className="min-w-0 truncate">{complete ? labels.complete : title}</span>
              <span className="shrink-0 font-mono text-[12px] font-normal text-muted-foreground tabular-nums">{labels.count(done, total)}</span>
            </h2>
            {description && !complete && <p className="truncate text-[12.5px] text-muted-foreground">{description}</p>}
          </div>
          {complete && onDismiss ? (
            <button type="button" onClick={onDismiss} className={GHOST}>
              {labels.dismiss}
            </button>
          ) : (
            action
          )}
        </div>
        <Bar ratio={ratio} done={done} total={total} label={labels.progress} />
      </section>
    );

  return (
    <section data-slot="setup-checklist" className={cn("rounded-xl bg-surface-1 p-4 sm:p-5", className)}>
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
            {complete && <Rosette size={18} animate />}
            {complete ? labels.complete : title}
          </h2>
          {(complete ? labels.completeHint : description) && <p className="mt-0.5 text-[13px] text-pretty text-muted-foreground">{complete ? labels.completeHint : description}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[11.5px] text-muted-foreground tabular-nums">{labels.count(done, total)}</span>
          {complete && onDismiss && (
            <button type="button" onClick={onDismiss} className={cn(GHOST, "h-7")}>
              {labels.dismiss}
            </button>
          )}
          {collapsible && (
            <button type="button" aria-expanded={open} aria-controls={listId} aria-label={open ? labels.fold : labels.unfold} onClick={() => setOpen((o) => !o)} className={cn(ICON_BUTTON, "size-7")}>
              <Icon.chevronDown className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", !open && "-rotate-90")} />
            </button>
          )}
        </div>
      </header>
      <div className="mt-4">
        <Bar ratio={ratio} done={done} total={total} label={labels.progress} />
      </div>
      <div id={listId} hidden={!open}>
        <ol className="mt-3 grid gap-0.5">
          {items.map((item, i) => (
            <li
              key={item.id}
              aria-current={item.status === "current" ? "step" : undefined}
              className={cn("flex items-start gap-3 rounded-lg px-2.5 py-2.5 transition-colors duration-200 motion-reduce:transition-none", item.status === "current" && "bg-surface-2")}
            >
              <span className="mt-px">
                <Mark status={item.status} index={i} />
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn("text-[13.5px] leading-snug", item.status === "done" && "text-muted-foreground", item.status === "current" && "font-medium text-foreground", item.status === "optional" && "text-muted-foreground")}>
                  {item.label}
                  <span className="sr-only">, {labels.status[item.status]}</span>
                </p>
                {item.description && item.status !== "done" && <p className="mt-0.5 text-[12.5px] leading-relaxed text-pretty text-muted-foreground">{item.description}</p>}
                {item.action && item.status === "current" && <div className="mt-2.5">{item.action}</div>}
              </div>
              <span aria-hidden="true" className={cn("shrink-0 pt-0.5 font-mono text-[10.5px] tracking-[0.04em] uppercase", item.status === "current" ? "text-primary" : "text-[var(--faint,var(--muted-foreground))]")}>
                {labels.status[item.status]}
              </span>
            </li>
          ))}
        </ol>
        {action && !complete && <div className="mt-3 flex justify-end">{action}</div>}
      </div>
    </section>
  );
}
