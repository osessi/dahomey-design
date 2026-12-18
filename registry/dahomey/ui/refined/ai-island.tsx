"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { formatElapsed } from "@/components/dahomey/refined/refined-core";
import { Mark, Rosette, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type IslandState = "idle" | "listening" | "thinking" | "answer" | "error";

export type IslandAction = { label: string; onClick: () => void };

const TEXT = {
  fr: { idle: "Demander", listening: "J'écoute", answer: "Réponse", error: "Connexion perdue", retry: "Réessayer", open: "Ouvrir la réponse", close: "Réduire", step: "Étape" },
  en: { idle: "Ask", listening: "Listening", answer: "Answer", error: "Connection lost", retry: "Retry", open: "Open the answer", close: "Collapse", step: "Step" },
};

const SPRING = { type: "spring", stiffness: 420, damping: 36, mass: 0.9 } as const;

/**
 * An assistant's presence as one pill at the top of a screen, which changes shape with what the
 * assistant is doing: a small pill at rest, a wider one with a level meter and a clock while it
 * listens, its current step while it works, a card with the answer and its actions, a short
 * error with a retry. The pill keeps its centre while it grows. The state is said politely to
 * screen readers; the answer card can be reduced and reopened (Escape reduces it). Under
 * prefers-reduced-motion the shape changes at once and the meter is still.
 */
export function AiIsland({
  state,
  name = "Assistant",
  step,
  stepIndex,
  stepCount,
  answer,
  actions = [],
  onAsk,
  onRetry,
  listeningSince,
  locale = "fr",
  className,
}: {
  state: IslandState;
  /** The assistant's name, at rest. */
  name?: string;
  /** What it is doing now, while thinking: « Lecture de 3 factures ». */
  step?: string;
  stepIndex?: number;
  stepCount?: number;
  /** The answer, shown in the card. */
  answer?: React.ReactNode;
  actions?: IslandAction[];
  /** Makes the resting pill a button. */
  onAsk?: () => void;
  onRetry?: () => void;
  /** When listening started (ms epoch), for the clock. */
  listeningSince?: number;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const reduced = useReducedMotionPref();
  const [collapsed, setCollapsed] = React.useState(false);
  const [now, setNow] = React.useState(() => Date.now());
  const cardId = React.useId();

  // A new state or a new answer opens the card again (adjusted during render, not in an effect).
  const [seen, setSeen] = React.useState({ state, answer });
  if (seen.state !== state || seen.answer !== answer) {
    setSeen({ state, answer });
    setCollapsed(false);
  }
  React.useEffect(() => {
    if (state !== "listening") return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [state]);

  const expanded = state === "answer" && !collapsed;
  const transition = reduced ? { duration: 0 } : SPRING;
  const said = state === "idle" ? name : state === "listening" ? t.listening : state === "thinking" ? (step ?? "…") : state === "answer" ? t.answer : t.error;

  const fade = reduced
    ? {}
    : { initial: { opacity: 0, filter: "blur(2px)" }, animate: { opacity: 1, filter: "blur(0px)" }, exit: { opacity: 0, transition: { duration: 0.08 } }, transition: { duration: 0.22, delay: 0.06 } };

  return (
    <div className={cn("flex w-full justify-center", className)} onKeyDown={(e) => e.key === "Escape" && expanded && (setCollapsed(true), e.stopPropagation())}>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
      <motion.div
        layout
        transition={transition}
        style={{ borderRadius: expanded ? 26 : 999 }}
        className="relative max-w-full overflow-hidden bg-[#0d0e0b] text-[#f5f6f0] shadow-[0_18px_40px_-20px_rgb(0_0_0/0.7),inset_0_0_0_1px_rgb(255_255_255/0.08)]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {state === "idle" ? (
            <motion.div key="idle" {...fade} className="flex h-10 items-center gap-2.5 px-4">
              {onAsk ? (
                <button type="button" onClick={onAsk} className="flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#f5f6f0]/70">
                  <Mark size={7} />
                  <span className="text-[13px] font-medium">{name}</span>
                  <span className="font-mono text-[10px] tracking-[0.1em] text-[#9da095] uppercase">{t.idle}</span>
                </button>
              ) : (
                <>
                  <Mark size={7} />
                  <span className="text-[13px] font-medium">{name}</span>
                </>
              )}
            </motion.div>
          ) : state === "listening" ? (
            <motion.div key="listening" {...fade} className="flex h-11 items-center gap-3 pr-4 pl-3">
              <span className="grid size-6 place-items-center rounded-full bg-primary">
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 text-primary-foreground">
                  <rect x="5.5" y="1.5" width="5" height="8.5" rx="2.5" fill="currentColor" />
                  <path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </span>
              <span className="text-[13px] font-medium">{t.listening}</span>
              <span aria-hidden="true" className="flex h-4 items-center gap-[3px]">
                {[0.9, 0.5, 1, 0.65, 0.8, 0.45, 0.75].map((h, i) => (
                  <span
                    key={i}
                    className="w-[3px] rounded-full bg-[#f5f6f0]"
                    style={{
                      height: `${h * 100}%`,
                      transformOrigin: "center",
                      animation: reduced ? undefined : `island-level ${0.7 + (i % 3) * 0.18}s ease-in-out ${i * 0.09}s infinite alternate`,
                    }}
                  />
                ))}
              </span>
              <span className="font-mono text-[11px] text-[#9da095] tabular-nums">{formatElapsed(listeningSince ? now - listeningSince : 0)}</span>
              <style>{"@keyframes island-level{from{transform:scaleY(.35)}to{transform:scaleY(1)}}"}</style>
            </motion.div>
          ) : state === "thinking" ? (
            <motion.div key="thinking" {...fade} className="flex h-11 max-w-[min(420px,calc(100vw-3rem))] items-center gap-3 pr-4 pl-3.5">
              <svg viewBox="0 0 20 20" aria-hidden="true" className={cn("size-4 shrink-0", !reduced && "animate-spin [animation-duration:1.1s]")}>
                <circle cx="10" cy="10" r="7.5" fill="none" stroke="rgb(255 255 255 / 0.16)" strokeWidth="2" />
                <path d="M10 2.5a7.5 7.5 0 0 1 7.5 7.5" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={step} {...fade} className="truncate text-[13px] font-medium">
                  {step ?? "…"}
                </motion.span>
              </AnimatePresence>
              {stepCount ? (
                <span className="shrink-0 font-mono text-[10.5px] text-[#9da095] tabular-nums">
                  {(stepIndex ?? 0) + 1}/{stepCount}
                </span>
              ) : null}
            </motion.div>
          ) : state === "error" ? (
            <motion.div key="error" {...fade} className="flex h-11 items-center gap-3 pr-1.5 pl-4">
              <span aria-hidden="true" className="size-2 rotate-45 bg-[#e0692b]" />
              <span className="text-[13px] font-medium">{t.error}</span>
              {onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="h-8 rounded-full bg-[#f5f6f0] px-3.5 text-[12.5px] font-medium text-[#0d0e0b] outline-none focus-visible:ring-2 focus-visible:ring-[#f5f6f0]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0e0b]"
                >
                  {t.retry}
                </button>
              ) : null}
            </motion.div>
          ) : expanded ? (
            <motion.div key="answer" {...fade} className="w-[min(400px,calc(100vw-2.5rem))] p-4" id={cardId}>
              <div className="flex items-center gap-2">
                <Rosette size={16} />
                <span className="text-[13px] font-semibold">{name}</span>
                <span className="font-mono text-[10px] tracking-[0.1em] text-[#9da095] uppercase">{t.answer}</span>
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label={t.close}
                  aria-expanded
                  aria-controls={cardId}
                  className="ml-auto grid size-7 place-items-center rounded-full text-[#9da095] outline-none hover:text-[#f5f6f0] focus-visible:ring-2 focus-visible:ring-[#f5f6f0]/70"
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                    <path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <div className="mt-2.5 text-[13.5px] leading-relaxed text-[#dcded5]">{answer}</div>
              {actions.length ? (
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {actions.map((a, i) => (
                    <button
                      key={a.label}
                      type="button"
                      onClick={a.onClick}
                      className={cn(
                        "h-8 rounded-full px-3.5 text-[12.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#f5f6f0]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0e0b]",
                        i === 0 ? "bg-primary text-primary-foreground" : "bg-white/[0.08] text-[#f5f6f0] hover:bg-white/[0.14]",
                      )}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </motion.div>
          ) : (
            <motion.div key="answer-pill" {...fade} className="flex h-10 items-center">
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-expanded={false}
                aria-label={t.open}
                className="flex h-10 items-center gap-2.5 rounded-full px-4 outline-none focus-visible:ring-2 focus-visible:ring-[#f5f6f0]/70"
              >
                <Rosette size={14} />
                <span className="text-[13px] font-medium">{t.answer}</span>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 text-[#9da095]">
                  <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
