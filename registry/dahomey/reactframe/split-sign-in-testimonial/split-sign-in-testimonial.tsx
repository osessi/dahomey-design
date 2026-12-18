"use client";

/**
 * Split Sign In with Testimonial, from ReactFrame (https://reactframe.com).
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

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  metric: string;
  color: string;
}

export interface SplitSignInTestimonialProps {
  testimonials?: Testimonial[];
  /** Email domains with single sign-on, mapped to the company name shown. */
  ssoDomains?: Record<string, string>;
  onSignIn?: (data: { email: string; password: string; remember: boolean }) => Promise<string | void> | string | void;
  onSso?: (email: string) => void;
  onPasskey?: () => Promise<boolean> | boolean;
  interval?: number;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", faint: "color-mix(in srgb, var(--foreground) 30%, transparent)", panel: "var(--background)", side: "var(--surface-1)", sideLine: "color-mix(in srgb, var(--foreground) 5%, transparent)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", field: "color-mix(in srgb, var(--foreground) 3%, transparent)", fieldBorder: "color-mix(in srgb, var(--foreground) 12%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)", primary: "var(--foreground)", onPrimary: "var(--background)", social: "color-mix(in srgb, var(--foreground) 4%, transparent)", error: "var(--destructive)", ok: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", track: "color-mix(in srgb, var(--foreground) 12%, transparent)" },
  light: { bg: "var(--surface-1)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", faint: "color-mix(in srgb, var(--foreground) 30%, transparent)", panel: "var(--surface-1)", side: "var(--surface-2)", sideLine: "color-mix(in srgb, var(--foreground) 5%, transparent)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", field: "var(--surface-1)", fieldBorder: "color-mix(in srgb, var(--foreground) 16%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)", primary: "var(--foreground)", onPrimary: "var(--surface-1)", social: "var(--surface-1)", error: "var(--destructive)", ok: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", track: "color-mix(in srgb, var(--foreground) 12%, transparent)" },
};

const TESTIMONIALS: Testimonial[] = [
  { quote: "We replaced three dashboards and a spreadsheet with Atlantique. Our Monday revenue review went from an hour of exporting to ten minutes of actual decisions.", name: "Hervé Bello", role: "VP Finance", company: "Golfe Studio", metric: "6× faster reporting", color: "var(--primary)" },
  { quote: "The first tool our sales and product teams agree on. Everyone looks at the same numbers, so the arguments are about what to do, not whose chart is right.", name: "Cyrille Houngbo", role: "Head of Revenue Ops", company: "Ferro & Co", metric: "31% more pipeline reviewed", color: "var(--brand-2)" },
  { quote: "Setup took an afternoon. Two weeks later our support leads were spotting churn risks before the accounts even knew they were unhappy.", name: "Chantal Houngbo", role: "Director of Customer Success", company: "Atlantique Fret", metric: "18% lower churn", color: "var(--brand-3)" },
];
const SSO: Record<string, string> = { "example.com": "Golfe Studio", "ferro.co": "Ferro & Co" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const initials = (n: string) =>
  n
    .split(" ")
    .map((w) => w[0])
    .join("");

export function SplitSignInTestimonial({ testimonials = TESTIMONIALS, ssoDomains = SSO, onSignIn, onSso, onPasskey, interval = 6, theme: themeProp, className }: SplitSignInTestimonialProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [mode, setMode] = React.useState<"password" | "sso" | "passkey">("password");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [show, setShow] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = React.useState<string | null>(null);
  const [active, setActive] = React.useState(0);
  const [elapsed, setElapsed] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Story-style rotation: elapsed fills the current bar, then moves on.
  React.useEffect(() => {
    if (paused || reduce) return;
    const id = setInterval(() => setElapsed((e) => e + 0.1), 100);
    return () => clearInterval(id);
  }, [paused, reduce]);
  React.useEffect(() => {
    if (elapsed < interval) return;
    const t = setTimeout(() => {
      setActive((a) => (a + 1) % testimonials.length);
      setElapsed(0);
    }, 0);
    return () => clearTimeout(t);
  }, [elapsed, interval, testimonials.length]);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const go = (i: number) => {
    setActive((i + testimonials.length) % testimonials.length);
    setElapsed(0);
  };
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  const ssoCompany = ssoDomains[domain];
  const emailBad = touched && !EMAIL.test(email);
  const pwBad = touched && mode === "password" && password.length < 1;

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      timer.current = setTimeout(resolve, reduce ? 0 : ms);
    });
  const demoSignIn = async () => {
    await wait(900);
    return password.toLowerCase() === "wrong" ? "That email and password don't match. Try again or reset your password." : undefined;
  };
  const submit = async () => {
    setTouched(true);
    setError(null);
    if (!EMAIL.test(email)) return;
    if (mode === "sso") {
      if (!ssoCompany) return;
      setStatus("busy");
      onSso?.(email);
      await wait(900);
      setStatus("done");
      return;
    }
    if (!password) return;
    setStatus("busy");
    const result = onSignIn ? await onSignIn({ email, password, remember }) : await demoSignIn();
    if (typeof result === "string") {
      setError(result);
      setStatus("idle");
      setPassword("");
    } else setStatus("done");
  };
  const passkey = async () => {
    setMode("passkey");
    setError(null);
    setStatus("busy");
    let ok = true;
    if (onPasskey) ok = await onPasskey();
    else await wait(1600);
    setStatus(ok ? "done" : "idle");
    if (!ok) {
      setMode("password");
      setError("Passkey sign-in was cancelled.");
    }
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.panel } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const fieldWrap = "flex h-11 items-center rounded-xl border px-3.5 focus-within:border-[var(--f)]";
  const t = testimonials[active];
  const cur = active;

  const quoteCard = (compact: boolean) => (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} className="relative" aria-roledescription="carousel" aria-label="What customers say">
      <div className="flex gap-1.5" aria-hidden="true">
        {testimonials.map((_, i) => (
          <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full" style={{ background: p.track }}>
            <span className="block h-full rounded-full" style={{ background: p.text, width: i < cur ? "100%" : i === cur ? `${Math.min(100, (elapsed / interval) * 100)}%` : "0%", transition: "width 100ms linear" }} />
          </span>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.figure key={cur} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="m-0" aria-live={paused ? "polite" : "off"}>
          <span className="mt-6 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium" style={{ background: `color-mix(in srgb, ${t.color} 13.3%, transparent)`, color: t.color }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 17l6-6 4 4 6-8" />
            </svg>
            {t.metric}
          </span>
          <blockquote className={cn("m-0 mt-4 font-medium tracking-[-0.01em]", compact ? "text-[15px] leading-[1.5]" : "text-[22px] leading-[1.4] @[1100px]:text-[24px]")}>&ldquo;{t.quote}&rdquo;</blockquote>
          <figcaption className="mt-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full text-[13px] font-semibold" style={{ background: `color-mix(in srgb, ${t.color} 18%, transparent)`, color: t.color }}>
              {initials(t.name)}
            </span>
            <span>
              <span className="block text-[14px] font-semibold">{t.name}</span>
              <span className="block text-[13px]" style={{ color: p.muted }}>
                {t.role}, {t.company}
              </span>
            </span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      <div className="mt-6 flex items-center gap-2">
        {[-1, 1].map((d) => (
          <button key={d} type="button" onClick={() => go(cur + d)} aria-label={d < 0 ? "Previous testimonial" : "Next testimonial"} className={cn("grid h-8 w-8 cursor-pointer place-items-center rounded-full border bg-transparent", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={d < 0 ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
            </svg>
          </button>
        ))}
        <span className="ml-1 text-[12px] tabular-nums" style={{ color: p.faint }}>
          {cur + 1} / {testimonials.length}
          {paused && " · paused"}
        </span>
      </div>
    </div>
  );

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="grid min-h-[720px] grid-cols-[minmax(0,1fr)] @[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Form */}
        <div className="flex flex-col px-6 py-8 @[640px]:px-12">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg text-[13px] font-bold text-background" style={{ background: "var(--brand-2)" }}>
              N
            </span>
            <span className="text-[15px] font-semibold">Atlantique</span>
          </div>
          <div className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-10">
            <AnimatePresence mode="wait" initial={false}>
              {status === "done" ? (
                <motion.div key="done" initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center" role="status">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${p.ok} 13.3%, transparent)`, color: p.ok }}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} />
                    </svg>
                  </span>
                  <h2 className="m-0 mt-5 text-[22px] font-semibold tracking-[-0.02em]">{mode === "sso" ? `Redirecting to ${ssoCompany}` : "You're signed in"}</h2>
                  <p className="m-0 mt-2 text-[14px]" style={{ color: p.muted }}>
                    {mode === "sso" ? "Finish signing in with your company account." : mode === "passkey" ? "Signed in with your passkey." : remember ? "We'll keep you signed in on this device." : "You'll be signed out when you close the browser."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus("idle");
                      setMode("password");
                      setPassword("");
                      setTouched(false);
                    }}
                    className={cn("mt-6 h-11 w-full cursor-pointer rounded-xl border bg-transparent text-[14px] font-medium", focus)}
                    style={{ borderColor: p.border, color: p.text, ...ring }}
                  >
                    Sign out
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submit();
                  }}
                >
                  <h2 className="m-0 text-[26px] font-semibold tracking-[-0.02em]">Welcome back</h2>
                  <p className="m-0 mt-1.5 text-[14px]" style={{ color: p.muted }}>
                    Sign in to your workspace.
                  </p>

                  <div className="mt-7 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => void passkey()} disabled={status === "busy"} className={cn("flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-[13.5px] font-medium disabled:cursor-wait", focus)} style={{ borderColor: mode === "passkey" ? p.focus : p.border, background: p.social, color: p.text, ...ring }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 11v3M8.5 8.6A5 5 0 0 1 17 12v2a10 10 0 0 1-1 4.4M7 12a5 5 0 0 1 .4-2M7 14.5a10 10 0 0 0 1.4 4.5M12 17v2.5M4 9.5A9 9 0 0 1 20.5 9M3.5 13a9 9 0 0 0 .7 3" />
                      </svg>
                      Passkey
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode(mode === "sso" ? "password" : "sso");
                        setError(null);
                        setTouched(false);
                      }}
                      disabled={status === "busy"}
                      aria-pressed={mode === "sso"}
                      className={cn("flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-[13.5px] font-medium disabled:cursor-wait", focus)}
                      style={{ borderColor: mode === "sso" ? p.focus : p.border, background: p.social, color: p.text, ...ring }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 21V5l8-2v18M12 7h8v14M8 8h.01M8 12h.01M8 16h.01M16 11h.01M16 15h.01M2 21h20" />
                      </svg>
                      {mode === "sso" ? "Use password" : "Single sign-on"}
                    </button>
                  </div>
                  <div className="my-6 flex items-center gap-3 text-[12px]" style={{ color: p.faint }} aria-hidden="true">
                    <span className="h-px flex-1" style={{ background: p.border }} />
                    or
                    <span className="h-px flex-1" style={{ background: p.border }} />
                  </div>

                  {mode === "passkey" && status === "busy" ? (
                    <div className="flex flex-col items-center gap-3 py-6" role="status">
                      <span className="relative grid h-16 w-16 place-items-center rounded-xl border" style={{ borderColor: p.border }}>
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={p.text} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 11v3M8.5 8.6A5 5 0 0 1 17 12v2a10 10 0 0 1-1 4.4M7 12a5 5 0 0 1 .4-2M7 14.5a10 10 0 0 0 1.4 4.5M12 17v2.5M4 9.5A9 9 0 0 1 20.5 9M3.5 13a9 9 0 0 0 .7 3" />
                        </svg>
                        {!reduce && <motion.span className="absolute inset-x-2 h-[2px] rounded-full" style={{ background: p.ok, boxShadow: `none` }} animate={{ top: ["18%", "82%", "18%"] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }} />}
                      </span>
                      <p className="m-0 text-[13px]" style={{ color: p.muted }}>
                        Confirm with your fingerprint, face or device PIN…
                      </p>
                    </div>
                  ) : (
                    <>
                      <label htmlFor={`${uid}-em`} className="text-[13px] font-medium">
                        {mode === "sso" ? "Work email" : "Email"}
                      </label>
                      <div className={cn(fieldWrap, "mt-1.5")} style={{ borderColor: emailBad ? p.error : p.fieldBorder, background: p.field, ["--f" as string]: p.focus }}>
                        <input id={`${uid}-em`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder={mode === "sso" ? "you@company.com" : "you@example.com"} aria-invalid={emailBad} aria-describedby={`${uid}-emh`} className="h-full min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-none" style={{ color: p.text }} />
                      </div>
                      <p id={`${uid}-emh`} className="m-0 mt-1.5 min-h-[18px] text-[12.5px]" style={{ color: emailBad ? p.error : ssoCompany ? p.ok : p.faint }} aria-live="polite">
                        {emailBad ? "Enter a valid email address." : mode === "sso" ? (ssoCompany ? `✓ ${ssoCompany} uses single sign-on. You'll continue on their sign-in page.` : domain.includes(".") ? "No single sign-on set up for this domain. Use your password instead." : "Try lena@example.com") : ssoCompany ? `${ssoCompany} uses single sign-on.` : ""}
                        {mode === "password" && ssoCompany && !emailBad && (
                          <button type="button" onClick={() => setMode("sso")} className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-[12.5px] underline underline-offset-2", focus)} style={{ color: p.text, ...ring }}>
                            Use SSO
                          </button>
                        )}
                      </p>

                      <AnimatePresence initial={false}>
                        {mode === "password" && (
                          <motion.div key="pw" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} className="overflow-hidden">
                            <div className="mt-3 flex items-baseline justify-between">
                              <label htmlFor={`${uid}-pw`} className="text-[13px] font-medium">
                                Password
                              </label>
                              <a href="#" className={cn("rounded text-[12.5px] no-underline", focus)} style={{ color: p.muted, ...ring }}>
                                Forgot password?
                              </a>
                            </div>
                            <div className={cn(fieldWrap, "mt-1.5 pr-1")} style={{ borderColor: pwBad || error ? p.error : p.fieldBorder, background: p.field, ["--f" as string]: p.focus }}>
                              <input id={`${uid}-pw`} type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" aria-invalid={pwBad || !!error} aria-describedby={`${uid}-err`} className="h-full min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-none" style={{ color: p.text }} />
                              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className={cn("grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent", focus)} style={{ color: p.muted, ...ring }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  {show ? <path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9.5 6a17 17 0 0 1-2.6 3.2M6.6 6.6C4.3 8 2.9 10.2 2.5 12c1 1.5 4.5 6 9.5 6 1.6 0 3-.4 4.3-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2" /> : <path d="M2.5 12C3.5 10.5 7 6 12 6s8.5 4.5 9.5 6c-1 1.5-4.5 6-9.5 6s-8.5-4.5-9.5-6ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />}
                                </svg>
                              </button>
                            </div>
                            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[13px] has-[:focus-visible]:underline" style={{ color: p.muted }}>
                              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 cursor-pointer" style={{ accentColor: p.primary }} />
                              Keep me signed in
                            </label>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <AnimatePresence initial={false}>
                        {error && (
                          <motion.p key="err" id={`${uid}-err`} role="alert" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} className="m-0 overflow-hidden text-[13px]" style={{ color: p.error }}>
                            <span className="mt-3 block">{error}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>

                      <button type="submit" disabled={status === "busy" || (mode === "sso" && !ssoCompany && touched)} className={cn("mt-5 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-0 text-[14px] font-semibold disabled:cursor-not-allowed disabled:opacity-50", focus)} style={{ background: p.primary, color: p.onPrimary, ...ring }}>
                        {status === "busy" && <motion.span className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-hidden="true" />}
                        {status === "busy" ? "Signing in…" : mode === "sso" ? "Continue with SSO" : "Sign in"}
                      </button>
                    </>
                  )}
                  <p className="m-0 mt-6 text-center text-[13px]" style={{ color: p.muted }}>
                    New to Atlantique?{" "}
                    <a href="#" className={cn("rounded font-medium underline underline-offset-2", focus)} style={{ color: p.text, ...ring }}>
                      Create an account
                    </a>
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
          <p className="m-0 text-[12px]" style={{ color: p.faint }}>
            © 2026 Atlantique · <a href="#" className="no-underline" style={{ color: p.faint }}>Privacy</a> · <a href="#" className="no-underline" style={{ color: p.faint }}>Terms</a>
          </p>
        </div>

        {/* Testimonials (wide) */}
        <aside className="relative hidden overflow-hidden border-l @[900px]:flex @[900px]:flex-col @[900px]:justify-between" style={{ background: p.side, borderColor: p.border }}>
          <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: `linear-gradient(${p.sideLine} 1px, transparent 1px), linear-gradient(90deg, ${p.sideLine} 1px, transparent 1px)`, backgroundSize: "48px 48px", maskImage: "radial-gradient(ellipse at 70% 30%, black, transparent 75%)" }} aria-hidden="true" />
          <div className="pointer-events-none absolute -top-40 -right-40 h-[28rem] w-[28rem] rounded-full transition-[background] duration-700" style={{ background: `transparent` }} aria-hidden="true" />
          <div className="relative flex flex-1 flex-col justify-center px-12 py-14">{quoteCard(false)}</div>
          <div className="relative border-t px-12 py-6" style={{ borderColor: p.border }}>
            <p className="m-0 text-[12px]" style={{ color: p.faint }}>
              Trusted by 4,000+ teams
            </p>
            <div className="mt-3 flex flex-wrap gap-x-7 gap-y-2 text-[14px] font-semibold tracking-[-0.01em]" style={{ color: p.muted }}>
              {["Golfe Studio", "Ferro & Co", "Atlantique Fret", "Halden Studio"].map((c, i) => (
                <span key={c} style={{ opacity: testimonials[cur]?.company === c ? 1 : 0.55, transition: "opacity 300ms" }} className={i === 3 ? "hidden @[1100px]:inline" : undefined}>
                  {c}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* Testimonials (narrow) */}
        <div className="border-t px-6 py-8 @[640px]:px-12 @[900px]:hidden" style={{ background: p.side, borderColor: p.border }}>
          {quoteCard(true)}
        </div>
      </div>
    </section>
  );
}

export default SplitSignInTestimonial;
