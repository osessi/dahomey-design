"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

type NudgeAction = { label: string; onClick?: () => void; href?: string };

/**
 * A line of attention: one sentence that points at something to do now (« 3 attendees have
 * not signed »), its action, a « later » and a close. No box and no colour band: a rule draws
 * across, then the words come in; closing folds the line away. Announced politely. Still under
 * prefers-reduced-motion.
 */
export function Nudge({
  children,
  action,
  later,
  onDismiss,
  count,
  dismissLabel = "Masquer",
  className,
}: {
  children: React.ReactNode;
  action?: NudgeAction;
  /** A second, quieter way out: « Plus tard ». */
  later?: NudgeAction;
  /** Called once the line has folded away. */
  onDismiss?: () => void;
  /** A number to lead with, in mono: how many things wait. */
  count?: number;
  dismissLabel?: string;
  className?: string;
}) {
  const [shown, setShown] = React.useState(true);
  const [ready, setReady] = React.useState(false);
  const reduced = useReducedMotionPref();
  React.useEffect(() => {
    const id = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);
  const hide = () => {
    setShown(false);
    window.setTimeout(() => onDismiss?.(), reduced ? 0 : 320);
  };
  const link = (a: NudgeAction, cls: string) =>
    a.href ? (
      <a href={a.href} onClick={a.onClick} className={cls}>
        {a.label}
      </a>
    ) : (
      <button type="button" onClick={a.onClick} className={cls}>
        {a.label}
      </button>
    );
  const on = ready && shown;

  return (
    <div
      role="status"
      className={cn("grid w-full transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none", shown ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0", className)}
    >
      <div className="overflow-hidden">
        <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px origin-left bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)] transition-transform duration-500 ease-[cubic-bezier(0.6,0,0.2,1)] motion-reduce:transition-none"
            style={{ transform: `scaleX(${on || reduced ? 1 : 0})` }}
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-px origin-right bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] transition-transform delay-150 duration-500 ease-[cubic-bezier(0.6,0,0.2,1)] motion-reduce:transition-none"
            style={{ transform: `scaleX(${on || reduced ? 1 : 0})` }}
          />
          <p
            className="flex min-w-0 flex-[1_1_16rem] items-baseline gap-3 text-[14px] leading-snug transition-[opacity,translate] delay-200 duration-500 motion-reduce:transition-none"
            style={{ opacity: on || reduced ? 1 : 0, translate: on || reduced ? "0 0" : "0 4px" }}
          >
            {count !== undefined ? <span className="font-mono text-[13px] font-semibold text-primary tabular-nums">{String(count).padStart(2, "0")}</span> : <span aria-hidden="true" className="size-1.5 shrink-0 translate-y-[-2px] rotate-45 bg-primary" />}
            <span className="min-w-0">{children}</span>
          </p>
          <span className="ml-auto flex items-center gap-1 transition-opacity delay-300 duration-500 motion-reduce:transition-none" style={{ opacity: on || reduced ? 1 : 0 }}>
            {later ? link(later, cn("rounded-md px-2 py-1 text-[13px] text-muted-foreground hover:text-foreground", FOCUS)) : null}
            {action
              ? link(action, cn("inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium text-foreground underline decoration-primary decoration-2 underline-offset-[5px] hover:decoration-foreground", FOCUS))
              : null}
            <button type="button" onClick={hide} aria-label={dismissLabel} className={cn("ml-1 grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
