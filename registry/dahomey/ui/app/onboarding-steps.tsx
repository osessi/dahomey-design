/*
 * The stages of a setup, and the flow that walks them.
 *
 * `OnboardingSteps` shows where the person stands. Wide: a numbered bubble per stage with its
 * name beneath, joined by a line that fills with --primary as each stage is finished. Narrow
 * (the strip's own width): one line, the stage on screen and its position, over one segment
 * per stage. Four states: done (the rosette), current (a soft ring), optional (a dashed ring)
 * and pending (a quiet number, not reachable). A done, current or optional stage can be
 * revisited in one click; the stage on screen is `aria-current="step"`, and each mark says
 * its status in words.
 *
 * `OnboardingFlow` holds the stages' screens: Back, Continue, Skip on an optional stage, a
 * slide in the direction of travel, focus moved to the new stage's title, and `onStepChange`
 * so the host can store the position and resume there. Reduced motion: cuts, no slides.
 */
"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { type StepStatus } from "@/components/dahomey/app/app-core";
import { FOCUS, GHOST, Icon, PRIMARY, Rosette, useControllableState, useWidth } from "@/components/dahomey/app/app-ui";

export type OnboardingStep = { id: string; label: string; optional?: boolean };

export type OnboardingStepsLabels = { nav: string; of: (position: number, total: number) => string; status: Record<StepStatus, string> };
const STEP_LABELS: OnboardingStepsLabels = {
  nav: "Étapes de la mise en route",
  of: (p, t) => `Étape ${p} sur ${t}`,
  status: { done: "terminée", current: "en cours", optional: "facultative", pending: "à venir" },
};

export type OnboardingStepsProps = {
  steps: OnboardingStep[];
  /** The status of each stage, by id. */
  statuses: Record<string, StepStatus>;
  /** The stage on screen; defaults to the current one. */
  viewing?: string;
  /** Called with a reachable stage's id. Without it the marks are not interactive. */
  onStepClick?: (id: string) => void;
  /** Below this width of the strip, in px, it becomes one line over segments. */
  compactBelow?: number;
  labels?: Partial<OnboardingStepsLabels>;
  className?: string;
};

function Bubble({ status, position }: { status: StepStatus; position: number }) {
  if (status === "done")
    return (
      <span className="grid size-8 place-items-center">
        <Rosette size={28} animate />
      </span>
    );
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-8 place-items-center rounded-full font-mono text-[12.5px] font-semibold tabular-nums transition-[background-color,box-shadow,color] duration-200 motion-reduce:transition-none",
        status === "current" && "bg-primary text-primary-foreground ring-4 ring-primary/20",
        status === "optional" && "bg-surface-1 text-foreground outline-1 outline-offset-[-1px] outline-dashed outline-primary/70",
        status === "pending" && "bg-surface-2 text-muted-foreground",
      )}
    >
      {position}
    </span>
  );
}

export function OnboardingSteps({ steps, statuses, viewing, onStepClick, compactBelow = 560, labels: labelsProp, className }: OnboardingStepsProps) {
  const labels = { ...STEP_LABELS, ...labelsProp, status: { ...STEP_LABELS.status, ...labelsProp?.status } };
  const [ref, width] = useWidth<HTMLElement>();
  const reduced = useReducedMotion() === true;
  const status = (s: OnboardingStep): StepStatus => statuses[s.id] ?? "pending";
  const shownId = viewing ?? steps.find((s) => status(s) === "current")?.id ?? steps[0]?.id;
  const shownIndex = Math.max(0, steps.findIndex((s) => s.id === shownId));
  const compact = width > 0 && width < compactBelow;

  const mark = (s: OnboardingStep, i: number, className: string, children: React.ReactNode) => {
    const st = status(s);
    const name = `${s.label}, ${labels.of(i + 1, steps.length).toLowerCase()}, ${labels.status[st]}`;
    const current = s.id === shownId ? "step" : undefined;
    if (!onStepClick || st === "pending")
      return (
        <span className={className} aria-current={current}>
          <span className="sr-only">{name}</span>
          <span aria-hidden="true" className="contents">
            {children}
          </span>
        </span>
      );
    return (
      <button type="button" onClick={() => onStepClick(s.id)} aria-current={current} className={cn(className, FOCUS, "cursor-pointer transition-colors duration-150 hover:bg-surface-2")}>
        {children}
        <span className="sr-only">, {labels.of(i + 1, steps.length).toLowerCase()}, {labels.status[st]}</span>
      </button>
    );
  };

  return (
    <nav ref={ref} aria-label={labels.nav} className={cn("w-full", className)}>
      {compact ? (
        <div className="grid gap-2">
          <p className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate font-medium">{steps[shownIndex]?.label}</span>
            <span className="shrink-0 font-mono text-[11.5px] text-muted-foreground tabular-nums">{labels.of(shownIndex + 1, steps.length)}</span>
          </p>
          <ol className="flex gap-1">
            {steps.map((s, i) => {
              const st = status(s);
              return (
                <li key={s.id} className="flex-1">
                  {mark(
                    s,
                    i,
                    "block h-6 w-full rounded py-2.5",
                    <span
                      className={cn(
                        "block h-1 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                        st === "done" ? "bg-primary" : st === "current" ? "bg-primary/55" : st === "optional" ? "bg-primary/25" : "bg-surface-3",
                        s.id === shownId && "ring-2 ring-primary/30",
                      )}
                    />,
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <ol className="flex items-start">
          {steps.map((s, i) => {
            const st = status(s);
            const next = steps[i + 1];
            const filled = st === "done";
            return (
              <li key={s.id} className={cn("flex min-w-0 items-start", next && "flex-1")}>
                {mark(
                  s,
                  i,
                  "flex w-[96px] shrink-0 flex-col items-center gap-1.5 rounded-lg px-1 py-1.5",
                  <>
                    <Bubble status={st} position={i + 1} />
                    <span className={cn("w-full truncate text-center text-[12.5px]", s.id === shownId ? "font-semibold text-foreground" : st === "pending" ? "text-muted-foreground" : "text-foreground")}>{s.label}</span>
                  </>,
                )}
                {next && (
                  <span aria-hidden="true" className="relative mx-[-30px] mt-[21px] h-0.5 min-w-4 flex-1 overflow-hidden rounded-full bg-surface-3">
                    <motion.span
                      className="absolute inset-0 origin-left rounded-full bg-primary"
                      initial={false}
                      animate={{ scaleX: filled ? 1 : 0 }}
                      transition={reduced ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </nav>
  );
}

/* ---------------------------------------------------------------- flow */

export type OnboardingFlowStep = OnboardingStep & {
  title: string;
  description?: string;
  content: React.ReactNode;
  /** False keeps Continue disabled (a required field is empty). */
  canContinue?: boolean;
};

export type OnboardingFlowLabels = OnboardingStepsLabels & { back: string; next: string; skip: string; finish: string };
const FLOW_LABELS: OnboardingFlowLabels = { ...STEP_LABELS, back: "Retour", next: "Continuer", skip: "Passer", finish: "Terminer" };

export type OnboardingFlowProps = {
  steps: OnboardingFlowStep[];
  /** The index on screen, controlled; or `defaultStep` to resume where the person left. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (index: number) => void;
  /** Stages already done (skipped optional stages are not). */
  completed?: string[];
  defaultCompleted?: string[];
  onCompletedChange?: (ids: string[]) => void;
  onFinish?: () => void;
  labels?: Partial<OnboardingFlowLabels>;
  className?: string;
};

/** A stage's title: after a move it takes the focus once it is on screen, so a screen reader starts there. */
function StageTitle({ id, focus, children }: { id: string; focus: boolean; children: React.ReactNode }) {
  const ref = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    if (focus) ref.current?.focus();
    // Only when the stage appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <h2 ref={ref} id={id} tabIndex={-1} className="text-[20px] font-semibold tracking-[-0.02em] outline-none">
      {children}
    </h2>
  );
}

export function OnboardingFlow({
  steps,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  completed: completedProp,
  defaultCompleted = [],
  onCompletedChange,
  onFinish,
  labels: labelsProp,
  className,
}: OnboardingFlowProps) {
  const labels = { ...FLOW_LABELS, ...labelsProp };
  const reduced = useReducedMotion() === true;
  const [index, setIndex] = useControllableState(stepProp, defaultStep, onStepChange);
  const [completed, setCompleted] = useControllableState(completedProp, defaultCompleted, onCompletedChange);
  const [direction, setDirection] = React.useState(1);
  const [moved, setMoved] = React.useState(false);
  const current = steps[Math.min(index, steps.length - 1)];
  const last = index >= steps.length - 1;


  // How far the person went: a stage up to there stays reachable after going back.
  const [reached, setReached] = React.useState(index);
  const furthest = Math.max(reached, index);
  const statuses: Record<string, StepStatus> = Object.fromEntries(
    steps.map((s, i) => [s.id, i === index ? "current" : completed.includes(s.id) ? "done" : i <= furthest ? "optional" : "pending"]),
  );

  const go = (to: number) => {
    setMoved(true);
    const target = Math.max(0, Math.min(steps.length - 1, to));
    setDirection(target > index ? 1 : -1);
    setReached((r) => Math.max(r, target));
    setIndex(target);
  };
  const next = (skip = false) => {
    if (!skip && !completed.includes(current.id)) setCompleted([...completed, current.id]);
    if (last) onFinish?.();
    else go(index + 1);
  };

  return (
    <div data-slot="onboarding-flow" className={cn("grid gap-6", className)}>
      <OnboardingSteps steps={steps} statuses={statuses} viewing={current.id} onStepClick={(id) => go(steps.findIndex((s) => s.id === id))} labels={labels} />
      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.section
            key={current.id}
            custom={direction}
            initial={reduced ? false : { opacity: 0, x: 28 * direction }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: -28 * direction }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            aria-labelledby={`${current.id}-title`}
            className="grid gap-5"
          >
            <header>
              <StageTitle id={`${current.id}-title`} focus={moved}>
                {current.title}
              </StageTitle>
              {current.description && <p className="mt-1 max-w-[60ch] text-[13.5px] leading-relaxed text-pretty text-muted-foreground">{current.description}</p>}
            </header>
            <div>{current.content}</div>
          </motion.section>
        </AnimatePresence>
      </div>
      <footer className="flex items-center gap-2">
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={cn(GHOST, index === 0 && "invisible")}>
          <Icon.arrowLeft className="size-3.5" />
          {labels.back}
        </button>
        <span className="flex-1" />
        {current.optional && !last && (
          <button type="button" onClick={() => next(true)} className={GHOST}>
            {labels.skip}
          </button>
        )}
        <button type="button" onClick={() => next()} disabled={current.canContinue === false} className={PRIMARY}>
          {last ? labels.finish : labels.next}
          {!last && <Icon.arrowRight className="size-3.5" />}
        </button>
      </footer>
    </div>
  );
}
