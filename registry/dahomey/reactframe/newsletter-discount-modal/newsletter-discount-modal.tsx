"use client";

/**
 * Newsletter Discount Modal, from ReactFrame (https://reactframe.com).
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

export interface NewsletterIssue {
  number: number;
  title: string;
  images: string[];
}

export interface NewsletterDiscountModalProps {
  store?: string;
  /** Percent off the first order. */
  discount?: number;
  code?: string;
  /** How long the code is valid after signing up, in hours. */
  validHours?: number;
  issue?: NewsletterIssue;
  interests?: string[];
  /** Open automatically after this many milliseconds. Set to null to wait for the teaser. */
  openAfter?: number | null;
  /** Return a Promise to keep the button busy while you subscribe the email. */
  onSubscribe?: (value: { email: string; frequency: "weekly" | "drops"; interests: string[] }) => void | Promise<void>;
  onApply?: (code: string) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 65%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    panel: "var(--surface-1)",
    photo: "var(--foreground)",
    input: "var(--surface-1)",
    scrim: "color-mix(in srgb, var(--foreground) 60%, transparent)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    accent: "var(--brand-3)",
    error: "var(--destructive)",
    ring: "color-mix(in srgb, var(--foreground) 50%, transparent)",
    ticket: "var(--brand-3)",
    ticketText: "var(--surface-1)",
  },
  light: {
    bg: "var(--surface-1)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 65%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    panel: "var(--surface-1)",
    photo: "var(--surface-2)",
    input: "var(--background)",
    scrim: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    accent: "var(--brand-3)",
    error: "var(--primary)",
    ring: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    ticket: "var(--foreground)",
    ticketText: "var(--surface-1)",
  },
};
// The letter is paper in both themes.
const PAPER = {
  bg: "var(--background)",
  ink: "var(--foreground)",
  soft: "color-mix(in srgb, var(--foreground) 55%, transparent)",
  rule: "color-mix(in srgb, var(--foreground) 12%, transparent)",
  stamp: "var(--primary)",
};

const ISSUE: NewsletterIssue = {
  number: 42,
  title: "The desk edit: five things we reach for every day",
  images: ["/demo-media/produits/laptop.webp", "/demo-media/produits/camera.webp", "/demo-media/produits/watch.webp", "/demo-media/produits/headphones.webp"],
};
const INTERESTS = ["Audio", "Desk setup", "Outdoor", "Watches"];
const GRID = [
  "/demo-media/produits/headphones.webp",
  "/demo-media/produits/watch.webp",
  "/demo-media/produits/stool.webp",
  "/demo-media/produits/laptop.webp",
  "/demo-media/produits/camera.webp",
  "/demo-media/produits/jar.webp",
  "/demo-media/produits/headphones.webp",
  "/demo-media/produits/calabash.webp",
];
const FREQUENCIES = [
  {
    id: "weekly" as const,
    label: "Weekly letter",
    detail: "Thursdays, one email",
  },
  {
    id: "drops" as const,
    label: "Drops only",
    detail: "New products, ~2 a month",
  },
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const pad = (n: number) => String(n).padStart(2, "0");

export function NewsletterDiscountModal({ store = "Lagune", discount = 15, code = "LETTER15", validHours = 48, issue = ISSUE, interests = INTERESTS, openAfter = 900, onSubscribe, onApply, theme: themeProp, className }: NewsletterDiscountModalProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [open, setOpen] = React.useState(false);
  const [teaser, setTeaser] = React.useState(false);
  const [step, setStep] = React.useState<"form" | "done">("form");
  const [email, setEmail] = React.useState("");
  const [frequency, setFrequency] = React.useState<"weekly" | "drops">("weekly");
  const [picked, setPicked] = React.useState<string[]>([interests[1] ?? interests[0]].filter(Boolean));
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [applied, setApplied] = React.useState(false);
  const [expiresAt, setExpiresAt] = React.useState<number | null>(null);
  const [now, setNow] = React.useState(0);
  const teaserRef = React.useRef<HTMLButtonElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (openAfter === null) {
      const t = setTimeout(() => setTeaser(true), 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setOpen(true), reduce ? 0 : openAfter);
    return () => clearTimeout(t);
  }, [openAfter, reduce]);

  const close = React.useCallback(() => {
    setOpen(false);
    setTeaser(true);
    setTimeout(() => teaserRef.current?.focus({ preventScroll: true }), 0);
  }, []);
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);
  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  // The countdown only ticks once there's a code, and only in the browser.
  React.useEffect(() => {
    if (expiresAt === null) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [expiresAt]);

  const focusOnce = React.useCallback((el: HTMLElement | null) => {
    if (el && !el.dataset.f) {
      el.dataset.f = "1";
      el.focus({ preventScroll: true });
    }
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) {
      setError("Enter an email like name@example.com.");
      emailRef.current?.focus();
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onSubscribe?.({
        email: email.trim(),
        frequency,
        interests: picked,
      });
      if (!onSubscribe && !reduce) await new Promise((r) => setTimeout(r, 900));
      setExpiresAt(Date.now() + validHours * 3600_000);
      setStep("done");
      setTeaser(false);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      /* clipboard can be blocked; the code is still on screen */
    }
    setCopied(true);
  };
  const reopen = () => {
    setTeaser(false);
    setOpen(true);
  };

  const left = expiresAt === null || now === 0 ? validHours * 3600 : Math.max(0, Math.round((expiresAt - now) / 1000));
  const countdown = `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
  const ring = {
    ["--tw-ring-color" as string]: p.ring,
    ["--tw-ring-offset-color" as string]: p.panel,
  } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const done = step === "done";
  const toggle = (x: string) => setPicked((list) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]));

  return (
    <section className={cn("@container relative flex min-h-[640px] w-full flex-col overflow-clip", className)} style={{ background: p.bg, color: p.title }}>
      {/* Store page behind */}
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 @[640px]:px-8" aria-hidden={open || undefined}>
        <div className="flex items-center justify-between">
          <span className="text-[17px] font-semibold">{store}</span>
          <span className="flex gap-4 text-[13px]" style={{ color: p.body }}>
            <span>Shop</span>
            <span className="hidden @[480px]:inline">Journal</span>
            <span>Cart (0)</span>
          </span>
        </div>
        <ul className="m-0 mt-6 grid list-none grid-cols-2 gap-3 p-0 @[760px]:grid-cols-4">
          {GRID.map((src) => (
            <li key={src} className="aspect-square overflow-hidden rounded-xl" style={{ background: p.photo }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </li>
          ))}
        </ul>
      </div>

      {/* Teaser tab, left after closing without signing up. A zero-height sticky rail keeps it
          in the bottom corner of the screen while the section is in view, however tall it is. */}
      <div className="pointer-events-none sticky bottom-5 z-10 h-0">
        <AnimatePresence>
          {teaser && !open && step === "form" && (
            <motion.div
              key="teaser"
              className="pointer-events-auto absolute bottom-0 left-5 flex items-center rounded-full "
              style={{ background: p.buttonBg, color: p.buttonText }}
              initial={reduce ? false : { opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 12 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
            >
              <button ref={teaserRef} type="button" onClick={reopen} className={cn("flex h-11 cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent pr-2 pl-4 text-[13px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-inset")} style={{ color: p.buttonText, ...ring }}>
                <span className="grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold" style={{ background: p.accent, color: "var(--foreground)" }} aria-hidden="true">
                  %
                </span>
                {discount}% off your first order
              </button>
              <button type="button" onClick={() => setTeaser(false)} aria-label="Dismiss offer" className={cn("mr-1.5 grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-inset")} style={{ color: p.buttonText, ...ring }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            className="absolute inset-0 z-20 flex items-start justify-center overflow-y-auto px-3 py-6 "
            style={{ background: p.scrim }}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            onMouseDown={(e) => e.target === e.currentTarget && close()}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${uid}-t`}
              className="relative my-auto grid w-full max-w-[800px] grid-cols-1 overflow-hidden rounded-xl border  @[680px]:grid-cols-[0.95fr_1.05fr]"
              style={{ background: p.panel, borderColor: p.line }}
              initial={reduce ? false : { opacity: 0, y: 30, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 16, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              {/* The letter */}
              <div className="relative hidden items-center justify-center overflow-hidden px-8 py-10 @[680px]:flex" style={{ background: theme === "dark" ? "var(--surface-2)" : "var(--surface-2)" }}>
                <span
                  aria-hidden="true"
                  className="absolute h-[78%] w-[72%] rounded-md"
                  style={{
                    background: "var(--surface-3)",
                    transform: "rotate(-5deg) translate(-14px, 8px)",
                    boxShadow: "var(--foreground) 35%, transparent)",
                  }}
                />
                <motion.article
                  aria-label={`Sample: issue ${issue.number}`}
                  className="relative w-[86%] max-w-[300px] rounded-md p-4"
                  style={{
                    background: PAPER.bg,
                    color: PAPER.ink,
                    boxShadow: "var(--foreground) 50%, transparent)",
                  }}
                  initial={reduce ? false : { rotate: 6, y: 30, opacity: 0 }}
                  animate={{ rotate: 2, y: 0, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 160,
                    damping: 18,
                    delay: reduce ? 0 : 0.15,
                  }}
                >
                  <p className="m-0 flex justify-between border-b pb-2 font-mono text-[9.5px] tracking-[0.14em] uppercase" style={{ borderColor: PAPER.rule, color: PAPER.soft }}>
                    <span>The {store} Letter</span>
                    <span>No. {issue.number}</span>
                  </p>
                  <p className="m-0 mt-3 font-serif text-[19px] leading-[1.15] tracking-[-0.01em]">{issue.title}</p>
                  <ul className="m-0 mt-3 grid list-none grid-cols-2 gap-1.5 p-0">
                    {issue.images.slice(0, 4).map((src) => (
                      <li key={src} className="aspect-[4/3] overflow-hidden rounded-[3px]" style={{ background: "var(--surface-2)" }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt="" className="h-full w-full object-cover" />
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 space-y-1.5" aria-hidden="true">
                    <span className="block h-1.5 w-full rounded-full" style={{ background: PAPER.rule }} />
                    <span className="block h-1.5 w-4/5 rounded-full" style={{ background: PAPER.rule }} />
                  </div>
                  <p className="m-0 mt-3 font-mono text-[9.5px] tracking-[0.1em] uppercase" style={{ color: PAPER.soft }}>
                    {frequency === "weekly" ? "Every Thursday" : "Only when something new lands"} · unsubscribe anytime
                  </p>
                  <AnimatePresence>
                    {done && (
                      <motion.span
                        key="stamp"
                        aria-hidden="true"
                        className="absolute -right-5 bottom-10 grid h-[92px] w-[92px] place-items-center rounded-full border-[3px] text-center font-mono text-[11px] leading-tight font-bold tracking-[0.1em] uppercase"
                        style={{
                          borderColor: PAPER.stamp,
                          color: PAPER.stamp,
                          background: "rgba(250,248,243,0.75)",
                          boxShadow: `inset 0 0 0 4px rgba(250,248,243,0.75), inset 0 0 0 5px ${PAPER.stamp}`,
                        }}
                        initial={reduce ? false : { scale: 2.2, opacity: 0, rotate: -40 }}
                        animate={{ scale: 1, opacity: 0.92, rotate: -14 }}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 18,
                        }}
                      >
                        You&apos;re
                        <br />
                        in
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.article>
              </div>

              {/* Form / result */}
              <div className="relative p-6 @[640px]:p-8">
                <button
                  type="button"
                  ref={focusOnce}
                  onClick={close}
                  aria-label="Close"
                  className={cn("absolute top-4 right-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0", focus)}
                  style={{ background: p.line, color: p.title, ...ring }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>

                <AnimatePresence mode="popLayout" initial={false}>
                  {!done ? (
                    <motion.form
                      key="form"
                      noValidate
                      onSubmit={submit}
                      initial={reduce ? false : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduce ? undefined : { opacity: 0, x: -24 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="m-0 font-mono text-[11px] tracking-[0.14em] uppercase" style={{ color: p.accent }}>
                        The {store} Letter
                      </p>
                      <h2 id={`${uid}-t`} className="m-0 mt-2 pr-10 text-[27px] leading-[1.1] font-semibold tracking-[-0.02em]">
                        {discount}% off when you join the list.
                      </h2>
                      <p className="m-0 mt-2 text-[14px] leading-relaxed" style={{ color: p.body }}>
                        New drops first, honest gear notes, no spam. Your code arrives the moment you sign up.
                      </p>

                      <fieldset className="m-0 mt-5 border-0 p-0">
                        <legend className="mb-2 text-[12px] font-medium" style={{ color: p.muted }}>
                          How often?
                        </legend>
                        <div role="radiogroup" aria-label="How often" className="grid grid-cols-2 gap-2">
                          {FREQUENCIES.map((f) => {
                            const on = frequency === f.id;
                            return (
                              <button
                                key={f.id}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => setFrequency(f.id)}
                                className={cn("relative cursor-pointer rounded-xl border px-3 py-2.5 text-left", focus)}
                                style={{
                                  borderColor: on ? p.accent : p.line,
                                  background: on ? (theme === "dark" ? "color-mix(in srgb, var(--brand-3) 8%, transparent)" : "color-mix(in srgb, var(--brand-3) 6%, transparent)") : "transparent",
                                  color: p.title,
                                  ...ring,
                                }}
                              >
                                <span className="flex items-center gap-2 text-[13.5px] font-semibold">
                                  <span
                                    className="grid h-4 w-4 shrink-0 place-items-center rounded-full border-[1.5px]"
                                    style={{
                                      borderColor: on ? p.accent : p.muted,
                                    }}
                                    aria-hidden="true"
                                  >
                                    {on && <motion.span layoutId={`${uid}-dot`} className="h-2 w-2 rounded-full" style={{ background: p.accent }} />}
                                  </span>
                                  {f.label}
                                </span>
                                <span className="mt-0.5 block pl-6 text-[12px]" style={{ color: p.muted }}>
                                  {f.detail}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      <fieldset className="m-0 mt-4 border-0 p-0">
                        <legend className="mb-2 text-[12px] font-medium" style={{ color: p.muted }}>
                          Into anything in particular? <span style={{ color: p.muted }}>(optional)</span>
                        </legend>
                        <div className="flex flex-wrap gap-1.5">
                          {interests.map((x) => {
                            const on = picked.includes(x);
                            return (
                              <motion.button
                                key={x}
                                type="button"
                                aria-pressed={on}
                                onClick={() => toggle(x)}
                                whileTap={reduce ? undefined : { scale: 0.94 }}
                                className={cn("flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium", focus)}
                                style={{
                                  borderColor: on ? p.title : p.line,
                                  background: on ? p.title : "transparent",
                                  color: on ? p.bg : p.body,
                                  ...ring,
                                }}
                              >
                                {on && (
                                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="m5 12 5 5 9-10" />
                                  </svg>
                                )}
                                {x}
                              </motion.button>
                            );
                          })}
                        </div>
                      </fieldset>

                      <label htmlFor={`${uid}-email`} className="mt-5 block text-[12px] font-medium" style={{ color: p.muted }}>
                        Email
                      </label>
                      <div className="mt-1.5 flex flex-col gap-2 @[440px]:flex-row">
                        <motion.input
                          ref={emailRef}
                          id={`${uid}-email`}
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError(null);
                          }}
                          placeholder="you@example.com"
                          aria-invalid={!!error}
                          aria-describedby={error ? `${uid}-err` : undefined}
                          animate={error && !reduce ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                          transition={{ duration: 0.35 }}
                          className="h-12 w-full min-w-0 rounded-xl border px-3.5 text-[14.5px] outline-none focus:border-[var(--fc)] @[440px]:flex-1"
                          style={{
                            background: p.input,
                            borderColor: error ? p.error : p.line,
                            color: p.title,
                            ["--fc" as string]: error ? p.error : p.title,
                          }}
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className={cn("relative h-12 shrink-0 cursor-pointer overflow-hidden rounded-xl border-0 px-5 text-[14px] font-semibold disabled:cursor-wait", focus)}
                          style={{
                            background: p.buttonBg,
                            color: p.buttonText,
                            ...ring,
                          }}
                        >
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                              key={busy ? "busy" : "idle"}
                              className="flex items-center justify-center gap-2"
                              initial={reduce ? false : { y: 12, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              exit={reduce ? undefined : { y: -12, opacity: 0 }}
                              transition={{ duration: 0.18 }}
                            >
                              {busy ? (
                                <>
                                  <motion.span
                                    className="h-4 w-4 rounded-full border-2"
                                    style={{
                                      borderColor: "currentColor",
                                      borderTopColor: "transparent",
                                    }}
                                    animate={reduce ? undefined : { rotate: 360 }}
                                    transition={{
                                      duration: 0.8,
                                      repeat: Infinity,
                                      ease: "linear",
                                    }}
                                    aria-hidden="true"
                                  />
                                  Joining…
                                </>
                              ) : (
                                <>Get my {discount}% off</>
                              )}
                            </motion.span>
                          </AnimatePresence>
                        </button>
                      </div>
                      <p id={`${uid}-err`} role="alert" className="m-0 mt-2 min-h-[18px] text-[12.5px]" style={{ color: p.error }}>
                        {error}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-3">
                        <p className="m-0 text-[11.5px]" style={{ color: p.muted }}>
                          One-click unsubscribe. We never share your email.
                        </p>
                        <button type="button" onClick={close} className={cn("shrink-0 cursor-pointer rounded border-0 bg-transparent p-0 text-[12.5px] underline underline-offset-4", focus)} style={{ color: p.body, ...ring }}>
                          Not now
                        </button>
                      </div>
                    </motion.form>
                  ) : (
                    <motion.div key="done" initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
                      <p className="m-0 font-mono text-[11px] tracking-[0.14em] uppercase" style={{ color: p.accent }}>
                        Welcome to the list
                      </p>
                      <h2 id={`${uid}-t`} className="m-0 mt-2 pr-10 text-[27px] leading-[1.1] font-semibold tracking-[-0.02em]">
                        Here&apos;s your {discount}% off.
                      </h2>
                      <p className="m-0 mt-2 text-[14px] leading-relaxed" style={{ color: p.body }}>
                        We also sent it to <span style={{ color: p.title }}>{email.trim()}</span>. Confirm your email so {frequency === "weekly" ? "the Thursday letter reaches you" : "drop alerts reach you"}.
                      </p>

                      {/* Ticket */}
                      <motion.div
                        className="relative mt-5 flex overflow-hidden rounded-xl"
                        style={{
                          background: p.ticket,
                          color: p.ticketText,
                          WebkitMask: "radial-gradient(circle 11px at 34% 0, transparent 98%, var(--foreground)) top / 100% 51% no-repeat, radial-gradient(circle 11px at 34% 100%, transparent 98%, var(--foreground)) bottom / 100% 51% no-repeat",
                          mask: "radial-gradient(circle 11px at 34% 0, transparent 98%, var(--foreground)) top / 100% 51% no-repeat, radial-gradient(circle 11px at 34% 100%, transparent 98%, var(--foreground)) bottom / 100% 51% no-repeat",
                        }}
                        initial={reduce ? false : { y: 40, rotate: -4, opacity: 0 }}
                        animate={{ y: 0, rotate: 0, opacity: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 260,
                          damping: 20,
                          delay: reduce ? 0 : 0.2,
                        }}
                      >
                        {!reduce && (
                          <motion.span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 w-1/3"
                            style={{
                              background: "transparent",
                            }}
                            initial={{ x: "-120%" }}
                            animate={{ x: "380%" }}
                            transition={{
                              duration: 1.1,
                              delay: 0.7,
                              ease: "easeInOut",
                            }}
                          />
                        )}
                        <div className="flex w-[34%] flex-col items-center justify-center border-r-2 border-dashed px-2 py-5" style={{ borderColor: "currentColor" }}>
                          <span className="text-[34px] leading-none font-bold tracking-[-0.04em] tabular-nums">{discount}%</span>
                          <span className="mt-1 text-[11px] font-semibold tracking-[0.12em] uppercase opacity-75">off</span>
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-4 py-4">
                          <span className="text-[11px] font-semibold tracking-[0.12em] uppercase opacity-70">Your code</span>
                          <span className="flex items-center gap-2">
                            <span className="truncate font-mono text-[20px] font-bold tracking-[0.08em]">{code}</span>
                            <button
                              type="button"
                              ref={focusOnce}
                              onClick={copy}
                              className={cn("h-8 shrink-0 cursor-pointer rounded-full border-0 px-3 text-[12px] font-semibold", focus)}
                              style={{
                                background: p.ticketText,
                                color: p.ticket,
                                ...ring,
                              }}
                            >
                              {copied ? "Copied ✓" : "Copy"}
                            </button>
                          </span>
                          <span className="font-mono text-[11.5px] tabular-nums opacity-75" aria-label={`Expires in ${countdown}`}>
                            Expires in {countdown}
                          </span>
                        </div>
                      </motion.div>
                      <p className="sr-only" aria-live="polite">
                        {copied ? "Code copied" : applied ? "Code applied to your cart" : ""}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setApplied(true);
                            onApply?.(code);
                          }}
                          disabled={applied}
                          className={cn("flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 px-5 text-[14px] font-semibold disabled:cursor-default", focus)}
                          style={{
                            background: p.buttonBg,
                            color: p.buttonText,
                            ...ring,
                          }}
                        >
                          {applied ? (
                            <>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="m5 12 5 5 9-10" />
                              </svg>
                              Applied to your cart
                            </>
                          ) : (
                            "Apply to cart"
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setOpen(false)}
                          className={cn("h-11 cursor-pointer rounded-xl border bg-transparent px-5 text-[14px] font-medium", focus)}
                          style={{
                            borderColor: p.line,
                            color: p.title,
                            ...ring,
                          }}
                        >
                          Keep shopping
                        </button>
                      </div>
                      {picked.length > 0 && (
                        <p className="m-0 mt-4 text-[12px]" style={{ color: p.muted }}>
                          We&apos;ll lean on {picked.join(", ").replace(/, ([^,]*)$/, " and $1")} in your letters.
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
