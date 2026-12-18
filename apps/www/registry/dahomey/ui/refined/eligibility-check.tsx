"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ArrowRight, FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";

export type EligibilityQuestion = {
  id: string;
  text: string;
  help?: string;
  /** The answer that keeps the person eligible. */
  expect: boolean;
  /** Said in the verdict when the answer is the other one. */
  reason: string;
};

/** The verdict for a set of answers: eligible when every answered question got its expected answer. */
export function eligibilityVerdict(questions: EligibilityQuestion[], answers: Record<string, boolean | undefined>) {
  const answered = questions.filter((q) => answers[q.id] !== undefined);
  const blocking = answered.filter((q) => answers[q.id] !== q.expect);
  return { done: answered.length === questions.length, eligible: blocking.length === 0, blocking };
}

/**
 * A short eligibility check: one yes-or-no question at a time, a ruler that fills as you go,
 * then a verdict: the rosette and a next step when everything fits, or the reasons that block,
 * each with a way back to its question. The two answers are toggle buttons in a named group; the verdict is announced.
 */
export function EligibilityCheck({
  title,
  questions,
  eligibleTitle = "Tu es éligible",
  eligibleText,
  ineligibleTitle = "Pas tout à fait",
  ineligibleText = "Ce qui bloque, d'après tes réponses :",
  action,
  yesLabel = "Oui",
  noLabel = "Non",
  backLabel = "Question précédente",
  restartLabel = "Recommencer",
  editLabel = "Modifier",
  stepLabel = (n: number, total: number) => `Question ${n} sur ${total}`,
  onComplete,
  className,
}: {
  title?: string;
  questions: EligibilityQuestion[];
  eligibleTitle?: string;
  eligibleText?: React.ReactNode;
  ineligibleTitle?: string;
  ineligibleText?: React.ReactNode;
  /** The next step shown with a positive verdict. */
  action?: { label: string; href: string };
  yesLabel?: string;
  noLabel?: string;
  backLabel?: string;
  restartLabel?: string;
  editLabel?: string;
  stepLabel?: (n: number, total: number) => string;
  onComplete?: (eligible: boolean, answers: Record<string, boolean>) => void;
  className?: string;
}) {
  const [answers, setAnswers] = React.useState<Record<string, boolean | undefined>>({});
  const [at, setAt] = React.useState(0);
  const verdict = eligibilityVerdict(questions, answers);
  const finished = at >= questions.length;
  const q = questions[Math.min(at, questions.length - 1)];
  const group = React.useRef<HTMLDivElement>(null);
  const result = React.useRef<HTMLDivElement>(null);
  const moved = React.useRef(false);

  React.useEffect(() => {
    if (!moved.current) return;
    if (finished) result.current?.focus();
    else group.current?.querySelector<HTMLButtonElement>("button[aria-pressed=true], button")?.focus();
  }, [at, finished]);

  const answer = (value: boolean) => {
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    moved.current = true;
    window.setTimeout(() => {
      setAt((a) => a + 1);
      if (at + 1 >= questions.length) {
        const v = eligibilityVerdict(questions, next);
        onComplete?.(v.eligible, next as Record<string, boolean>);
      }
    }, 180);
  };

  const progress = finished ? 1 : at / questions.length;

  return (
    <div className={cn("w-full rounded-2xl bg-[var(--surface-1,var(--card))] p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)] sm:p-7", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{title ?? "Éligibilité"}</p>
        <p className="font-mono text-[10.5px] text-muted-foreground tabular-nums" aria-hidden="true">
          {String(Math.min(at + 1, questions.length)).padStart(2, "0")} / {String(questions.length).padStart(2, "0")}
        </p>
      </div>
      <div aria-hidden="true" className="mt-3 grid h-1 gap-1" style={{ gridTemplateColumns: `repeat(${questions.length}, minmax(0,1fr))` }}>
        {questions.map((x, i) => (
          <span key={x.id} className="relative overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
            <span
              className={cn(
                "absolute inset-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                answers[x.id] !== undefined && answers[x.id] !== x.expect ? "bg-destructive" : "bg-primary",
              )}
              style={{ transform: `scaleX(${i < progress * questions.length ? 1 : 0})` }}
            />
          </span>
        ))}
      </div>

      {!finished ? (
        <div key={q.id} className="mt-7 motion-safe:animate-[elig-in_.35s_cubic-bezier(.2,.8,.2,1)]">
          <style>{`@keyframes elig-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
          <div ref={group} role="group" aria-labelledby={`${q.id}-q`} aria-describedby={q.help ? `${q.id}-h` : undefined}>
            <p className="sr-only">{stepLabel(at + 1, questions.length)}</p>
            <p id={`${q.id}-q`} className="text-[20px] leading-snug font-semibold tracking-[-0.02em] text-balance">
              {q.text}
            </p>
            {q.help ? (
              <p id={`${q.id}-h`} className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                {q.help}
              </p>
            ) : null}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:max-w-sm">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  aria-pressed={answers[q.id] === v}
                  onClick={() => answer(v)}
                  className={cn(
                    "flex h-12 items-center justify-between rounded-xl px-4 text-[14.5px] font-medium shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] transition-colors hover:bg-[var(--surface-2,var(--muted))] aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:shadow-none motion-reduce:transition-none",
                    FOCUS,
                  )}
                >
                  {v ? yesLabel : noLabel}
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 opacity-50">
                    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
          {at > 0 ? (
            <button
              type="button"
              onClick={() => {
                moved.current = true;
                setAt(at - 1);
              }}
              className={cn("mt-5 inline-flex items-center gap-1.5 rounded text-[13px] text-muted-foreground hover:text-foreground", FOCUS)}
            >
              <ArrowRight className="rotate-180" />
              {backLabel}
            </button>
          ) : null}
        </div>
      ) : (
        <div ref={result} tabIndex={-1} role="status" className="mt-7 outline-none motion-safe:animate-[elig-in_.35s_cubic-bezier(.2,.8,.2,1)]">
          <style>{`@keyframes elig-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
          {verdict.eligible ? (
            <>
              <p className="flex items-center gap-2.5 text-[22px] font-semibold tracking-[-0.02em]">
                <Rosette size={24} />
                {eligibleTitle}
              </p>
              {eligibleText ? <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{eligibleText}</p> : null}
              {action ? (
                <a href={action.href} className={cn("mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:opacity-90", FOCUS)}>
                  {action.label}
                  <ArrowRight />
                </a>
              ) : null}
            </>
          ) : (
            <>
              <p className="text-[22px] font-semibold tracking-[-0.02em]">{ineligibleTitle}</p>
              <p className="mt-2 text-[14px] text-muted-foreground">{ineligibleText}</p>
              <ul className="mt-4 grid gap-px overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
                {verdict.blocking.map((b) => (
                  <li key={b.id} className="flex items-start justify-between gap-4 bg-[var(--surface-1,var(--card))] px-4 py-3">
                    <span className="flex gap-3 text-[14px] leading-snug">
                      <span aria-hidden="true" className="mt-[7px] size-1.5 shrink-0 rotate-45 bg-destructive" />
                      {b.reason}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        moved.current = true;
                        setAt(questions.indexOf(b));
                      }}
                      className={cn("shrink-0 rounded text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground", FOCUS)}
                    >
                      {editLabel}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              moved.current = true;
              setAnswers({});
              setAt(0);
            }}
            className={cn("mt-5 block rounded text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground", FOCUS)}
          >
            {restartLabel}
          </button>
        </div>
      )}
    </div>
  );
}
