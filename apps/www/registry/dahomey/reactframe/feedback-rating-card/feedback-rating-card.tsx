"use client";

/**
 * Feedback Rating Card, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface FeedbackRatingCardProps {
  product?: string;
  scale?: "nps" | "csat";
  onSubmit?: (data: { score: number; tags: string[]; comment: string; followUp: boolean }) => Promise<void> | void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", input: "var(--surface-1)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", on: "var(--foreground)", onText: "var(--background)", red: "var(--destructive)", amber: "var(--primary)", green: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--surface-2)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 42%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", input: "var(--background)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", on: "var(--foreground)", onText: "var(--background)", red: "var(--destructive)", amber: "var(--primary)", green: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};
const TAGS_GOOD = ["Easy to use", "Fast", "Great support", "Saves me time", "Looks great"];
const TAGS_BAD = ["Too slow", "Hard to find things", "Missing features", "Price", "Bugs"];
const FACES = [
  { label: "Very unhappy", mouth: "M8 16.5c1.2-1.6 2.6-2.3 4-2.3s2.8.7 4 2.3" },
  { label: "Unhappy", mouth: "M8.5 16c1-.9 2.2-1.3 3.5-1.3s2.5.4 3.5 1.3" },
  { label: "Neutral", mouth: "M8.5 15.5h7" },
  { label: "Happy", mouth: "M8.5 14.5c1 1 2.2 1.5 3.5 1.5s2.5-.5 3.5-1.5" },
  { label: "Very happy", mouth: "M8 14c1.1 1.6 2.5 2.4 4 2.4s2.9-.8 4-2.4" },
];

export function FeedbackRatingCard({ product = "Atlantique", scale = "nps", onSubmit, theme: themeProp, className }: FeedbackRatingCardProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [score, setScore] = React.useState<number | null>(null);
  const [hover, setHover] = React.useState<number | null>(null);
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [tags, setTags] = React.useState<string[]>([]);
  const [comment, setComment] = React.useState("");
  const [followUp, setFollowUp] = React.useState(true);
  const [sending, setSending] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusOnce = React.useCallback((el: HTMLElement | null) => el?.focus({ preventScroll: true }), []);

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const nps = scale === "nps";
  const shown = hover ?? score;
  const band = (s: number) => (nps ? (s <= 6 ? "detractor" : s <= 8 ? "passive" : "promoter") : s <= 2 ? "detractor" : s === 3 ? "passive" : "promoter");
  const color = (s: number) => ({ detractor: p.red, passive: p.amber, promoter: p.green })[band(s)];
  const good = score !== null && band(score) === "promoter";
  const question = score === null ? "" : good ? "What do you like most?" : band(score) === "passive" ? "What would make it a 10?" : "What's the one thing we should fix?";
  const tagList = good ? TAGS_GOOD : TAGS_BAD;

  const choose = (s: number) => {
    setScore(s);
    setTags([]);
    timer.current = setTimeout(() => setStep(2), reduce ? 0 : 350);
  };
  const submit = () => {
    if (score === null || sending) return;
    setSending(true);
    const done = () => {
      setSending(false);
      setStep(3);
    };
    const r = onSubmit?.({ score, tags, comment: comment.trim(), followUp });
    if (r instanceof Promise) r.then(done, () => setSending(false));
    else timer.current = setTimeout(done, reduce ? 0 : 800);
  };
  const reset = () => {
    setStep(1);
    setScore(null);
    setTags([]);
    setComment("");
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  return (
    <section className={cn("@container grid min-h-[560px] w-full place-items-center px-4 py-12", className)} style={{ background: p.bg, color: p.text }}>
      <AnimatePresence mode="popLayout" initial={false}>
        {dismissed ? (
          <motion.button key="pill" type="button" onClick={() => setDismissed(false)} initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.8 }} className={cn("flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-[13px] font-medium", focus)} style={{ background: p.card, borderColor: p.border, color: p.text, ...ring }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 5h16v11H8l-4 4V5Z" />
            </svg>
            Give feedback
          </motion.button>
        ) : (
          <motion.div key="card" layout={!reduce} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, scale: 0.9 }} transition={{ type: "spring", stiffness: 420, damping: 36 }} className="w-full max-w-[480px] overflow-hidden rounded-xl border" style={{ background: p.card, borderColor: p.border }} role="region" aria-labelledby={`${uid}-q`}>
            <div className="flex items-center justify-between px-5 pt-4">
              <span className="flex gap-1" aria-label={`Step ${Math.min(step, 2)} of 2`}>
                {[1, 2].map((s) => (
                  <motion.span key={s} className="h-1 rounded-full" initial={false} animate={{ width: step >= s ? 20 : 10, backgroundColor: step >= s ? p.on : p.border }} />
                ))}
              </span>
              {step < 3 && (
                <button type="button" onClick={() => setDismissed(true)} className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-[12.5px]", focus)} style={{ color: p.faint, ...ring }}>
                  Not now
                </button>
              )}
            </div>
            <motion.div layout={!reduce ? "position" : false} className="px-5 pt-3 pb-5">
              {step === 1 && (
                <motion.div key="s1" initial={reduce ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                  <h2 id={`${uid}-q`} className="m-0 text-[17px] font-semibold tracking-[-0.01em]">
                    {nps ? `How likely are you to recommend ${product} to a colleague?` : `How was your experience with ${product} today?`}
                  </h2>
                  <div role="radiogroup" aria-labelledby={`${uid}-q`} className={cn("mt-5 grid gap-1.5", nps ? "grid-cols-11" : "grid-cols-5")} onMouseLeave={() => setHover(null)}>
                    {Array.from({ length: nps ? 11 : 5 }, (_, i) => {
                      const s = nps ? i : i + 1;
                      const lit = shown !== null && (nps ? s <= shown : s === shown);
                      const c = shown !== null ? color(shown) : p.on;
                      return (
                        <motion.button
                          key={s}
                          type="button"
                          role="radio"
                          aria-checked={score === s}
                          aria-label={nps ? `${s}` : FACES[i].label}
                          onMouseEnter={() => setHover(s)}
                          onFocus={() => setHover(s)}
                          onBlur={() => setHover(null)}
                          onClick={() => choose(s)}
                          whileTap={reduce ? undefined : { scale: 0.92 }}
                          className={cn("grid cursor-pointer place-items-center rounded-lg border text-[13px] font-medium tabular-nums transition-colors", focus, nps ? "h-10" : "h-14")}
                          style={{ borderColor: lit ? c : p.border, background: lit ? `color-mix(in srgb, ${c} 13.3%, transparent)` : "transparent", color: lit ? c : p.muted, ...ring }}
                        >
                          {nps ? (
                            s
                          ) : (
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                              <circle cx="12" cy="12" r="9" />
                              <path d="M9 10h.01M15 10h.01" strokeWidth="2.4" />
                              <path d={FACES[i].mouth} />
                            </svg>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex justify-between text-[11.5px]" style={{ color: p.faint }}>
                    <span>{nps ? "Not likely" : "Very unhappy"}</span>
                    <span aria-live="polite" style={{ color: shown !== null ? color(shown) : p.faint }}>
                      {shown !== null ? (nps ? `${shown} · ${band(shown) === "promoter" ? "Would recommend" : band(shown) === "passive" ? "Maybe" : "Unlikely"}` : FACES[shown - 1].label) : ""}
                    </span>
                    <span>{nps ? "Very likely" : "Very happy"}</span>
                  </div>
                </motion.div>
              )}

              {step === 2 && score !== null && (
                <motion.form
                  key="s2"
                  initial={reduce ? false : { opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    submit();
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <button type="button" onClick={() => setStep(1)} aria-label="Change score" className={cn("grid h-9 min-w-9 cursor-pointer place-items-center rounded-lg border px-2 text-[14px] font-semibold tabular-nums", focus)} style={{ borderColor: color(score), background: `color-mix(in srgb, ${color(score)} 13.3%, transparent)`, color: color(score), ...ring }}>
                      {nps ? score : `${score}/5`}
                    </button>
                    <h2 id={`${uid}-q`} className="m-0 text-[17px] font-semibold tracking-[-0.01em]">
                      {question}
                    </h2>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Quick picks">
                    {tagList.map((t) => {
                      const on = tags.includes(t);
                      return (
                        <motion.button key={t} type="button" aria-pressed={on} onClick={() => setTags((x) => (on ? x.filter((y) => y !== t) : [...x, t]))} whileTap={reduce ? undefined : { scale: 0.95 }} className={cn("h-8 cursor-pointer rounded-full border px-3 text-[12.5px]", focus)} style={{ borderColor: on ? color(score) : p.border, background: on ? `color-mix(in srgb, ${color(score)} 12.2%, transparent)` : "transparent", color: on ? p.text : p.muted, ...ring }}>
                          {on && "✓ "}
                          {t}
                        </motion.button>
                      );
                    })}
                  </div>
                  <label htmlFor={`${uid}-c`} className="sr-only">
                    Comment
                  </label>
                  <textarea id={`${uid}-c`} ref={focusOnce} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} rows={3} placeholder={good ? "Tell us more (optional)" : "What happened? The more detail, the better (optional)"} className={cn("mt-3 block w-full resize-none rounded-xl border px-3 py-2.5 text-[13.5px] leading-[1.5]", focus)} style={{ borderColor: p.border, background: p.input, color: p.text, ...ring }} />
                  <div className="mt-1.5 flex items-center justify-between text-[12px]" style={{ color: p.faint }}>
                    <label className="flex cursor-pointer items-center gap-2 has-[:focus-visible]:underline">
                      <input type="checkbox" checked={followUp} onChange={(e) => setFollowUp(e.target.checked)} className="h-4 w-4 cursor-pointer" style={{ accentColor: p.on }} />
                      You can contact me about this
                    </label>
                    <span className="tabular-nums">{comment.length}/500</span>
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <button type="button" onClick={() => setStep(1)} className={cn("h-9 cursor-pointer rounded-lg border bg-transparent px-3.5 text-[13px]", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
                      Back
                    </button>
                    <button type="submit" disabled={sending} className={cn("flex h-9 min-w-[110px] cursor-pointer items-center justify-center gap-2 rounded-lg border-0 px-3.5 text-[13px] font-medium disabled:cursor-wait", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                      {sending && <motion.span className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-hidden="true" />}
                      {sending ? "Sending…" : "Send feedback"}
                    </button>
                  </div>
                </motion.form>
              )}

              {step === 3 && score !== null && (
                <motion.div key="s3" initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="py-3 text-center" role="status">
                  <motion.span className="mx-auto grid h-12 w-12 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${p.green} 13.3%, transparent)`, color: p.green }} initial={reduce ? false : { scale: 0.5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 380, damping: 14 }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  </motion.span>
                  <h2 className="m-0 mt-4 text-[18px] font-semibold">{good ? "Thank you, that made our day" : "Thanks for being honest"}</h2>
                  <p className="m-0 mx-auto mt-1.5 max-w-[340px] text-[13.5px] leading-[1.55]" style={{ color: p.muted }}>
                    {good ? `Would you share it publicly? A short review helps other teams find ${product}.` : followUp ? "Someone from the product team will read this and may reach out within two working days." : "Every response is read by the product team."}
                  </p>
                  <div className="mt-5 flex justify-center gap-2">
                    {good && (
                      <a href="#" className={cn("flex h-9 items-center rounded-lg border-0 px-3.5 text-[13px] font-medium no-underline", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                        Write a review
                      </a>
                    )}
                    <button type="button" onClick={reset} className={cn("h-9 cursor-pointer rounded-lg border bg-transparent px-3.5 text-[13px]", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
                      Done
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default FeedbackRatingCard;
