"use client";

/**
 * Reset Password Card, from ReactFrame (https://reactframe.com).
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

type Step = "checking" | "form" | "saving" | "done" | "expired" | "sent";

export interface ResetPasswordCardProps {
  email?: string;
  linkState?: "valid" | "expired";
  /** Seconds left before the link expires. */
  expiresIn?: number;
  minLength?: number;
  onReset?: (password: string, signOutOthers: boolean) => Promise<void> | void;
  onRequestLink?: (email: string) => Promise<void> | void;
  onContinue?: () => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", faint: "color-mix(in srgb, var(--foreground) 30%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", field: "color-mix(in srgb, var(--foreground) 3%, transparent)", fieldBorder: "color-mix(in srgb, var(--foreground) 12%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)", primary: "var(--foreground)", onPrimary: "var(--background)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", error: "var(--destructive)", ok: "var(--brand-3)", warn: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--surface-2)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", faint: "color-mix(in srgb, var(--foreground) 30%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", field: "var(--surface-1)", fieldBorder: "color-mix(in srgb, var(--foreground) 16%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)", primary: "var(--foreground)", onPrimary: "var(--surface-1)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", error: "var(--destructive)", ok: "var(--brand-3)", warn: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function ResetPasswordCard({ email: email0 = "lena@example.com", linkState = "valid", expiresIn = 1752, minLength = 10, onReset, onRequestLink, onContinue, theme: themeProp, className }: ResetPasswordCardProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [step, setStep] = React.useState<Step>("checking");
  const [pw, setPw] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [show, setShow] = React.useState(false);
  const [signOut, setSignOut] = React.useState(true);
  const [touched, setTouched] = React.useState(false);
  const [left, setLeft] = React.useState(expiresIn);
  const [redirect, setRedirect] = React.useState(3);
  const [email, setEmail] = React.useState(email0);
  const [cooldown, setCooldown] = React.useState(0);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Pretend to check the token, then show the right screen.
  React.useEffect(() => {
    const t = setTimeout(() => setStep(linkState === "valid" ? "form" : "expired"), reduce ? 0 : 700);
    return () => clearTimeout(t);
  }, [linkState, reduce]);
  React.useEffect(() => {
    const id = setInterval(() => {
      setLeft((s) => Math.max(0, s - 1));
      setCooldown((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);
  React.useEffect(() => {
    if (step !== "form" || left > 0) return;
    const t = setTimeout(() => setStep("expired"), 0);
    return () => clearTimeout(t);
  }, [step, left]);
  React.useEffect(() => {
    if (step !== "done") return;
    if (redirect === 0) {
      onContinue?.();
      return;
    }
    const t = setTimeout(() => setRedirect((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [step, redirect, onContinue]);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const rules = [
    { id: "len", label: `${minLength}+ characters`, ok: pw.length >= minLength },
    { id: "case", label: "Upper & lower case", ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
    { id: "num", label: "A number", ok: /\d/.test(pw) },
    { id: "sym", label: "A symbol", ok: /[^A-Za-z0-9]/.test(pw) },
  ];
  const passed = rules.filter((r) => r.ok).length;
  const strong = passed >= 3 && rules[0].ok;
  const matches = confirm.length > 0 && confirm === pw;
  const canSave = strong && matches;

  const run = (fn: (() => Promise<void> | void) | undefined, done: () => void, ms = 800) => {
    const r = fn?.();
    if (r instanceof Promise) r.then(done, () => setStep((s) => (s === "saving" ? "form" : s)));
    else timer.current = setTimeout(done, reduce ? 0 : ms);
  };
  const save = () => {
    setTouched(true);
    if (!canSave || step !== "form") return;
    setStep("saving");
    run(onReset && (() => onReset(pw, signOut)), () => {
      setRedirect(3);
      setStep("done");
    });
  };
  const requestLink = () => {
    if (!EMAIL.test(email) || cooldown > 0) return;
    setCooldown(30);
    run(onRequestLink && (() => onRequestLink(email)), () => setStep("sent"), 600);
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.panel } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const primary = cn("mt-5 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-0 text-[14px] font-semibold disabled:cursor-not-allowed disabled:opacity-40", focus);
  const fieldWrap = "flex h-11 items-center rounded-xl border pr-1 pl-3.5 focus-within:border-[var(--f)]";
  // Enter-only: screens swap instantly and the new one fades up.
  const fade = { initial: reduce ? false : { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.2 } } as const;
  const tile = (path: string, color: string) => (
    <span className="grid h-11 w-11 place-items-center rounded-xl border" style={{ borderColor: p.border, color }} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </span>
  );
  const eye = (
    <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide passwords" : "Show passwords"} aria-pressed={show} className={cn("grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent", focus)} style={{ color: p.muted, ...ring }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {show ? <path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9.5 6a17 17 0 0 1-2.6 3.2M6.6 6.6C4.3 8 2.9 10.2 2.5 12c1 1.5 4.5 6 9.5 6 1.6 0 3-.4 4.3-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2" /> : <path d="M2.5 12C3.5 10.5 7 6 12 6s8.5 4.5 9.5 6c-1 1.5-4.5 6-9.5 6s-8.5-4.5-9.5-6ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />}
      </svg>
    </button>
  );

  return (
    <section className={cn("@container grid min-h-[640px] w-full place-items-center px-4 py-12", className)} style={{ background: p.bg, color: p.text }}>
      <motion.div layout={!reduce} transition={{ duration: 0.25 }} className="w-full max-w-[400px] overflow-hidden rounded-xl border p-6 @[480px]:p-8" style={{ background: p.panel, borderColor: p.border }}>
        <AnimatePresence mode="wait" initial={false}>
          {step === "checking" && (
            <motion.div key="checking" {...fade} className="flex flex-col items-center gap-3 py-10 text-center" role="status">
              <motion.span className="h-6 w-6 rounded-full border-2 border-t-transparent" style={{ borderColor: p.muted, borderTopColor: "transparent" }} animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} />
              <p className="m-0 text-[13.5px]" style={{ color: p.muted }}>
                Checking your reset link…
              </p>
            </motion.div>
          )}

          {(step === "form" || step === "saving") && (
            <motion.form
              key="form"
              {...fade}
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              {tile("M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2", p.text)}
              <h2 className="m-0 mt-5 text-[22px] font-semibold tracking-[-0.02em]">Set a new password</h2>
              <p className="m-0 mt-1.5 text-[14px] leading-relaxed" style={{ color: p.muted }}>
                for <span style={{ color: p.text }}>{email0}</span>
              </p>
              <input type="email" value={email0} readOnly autoComplete="username" className="sr-only" tabIndex={-1} aria-hidden="true" />

              <label htmlFor={`${uid}-pw`} className="mt-6 block text-[13px] font-medium">
                New password
              </label>
              <div className={cn(fieldWrap, "mt-1.5")} style={{ borderColor: touched && !strong ? p.error : p.fieldBorder, background: p.field, ["--f" as string]: p.focus }}>
                <input id={`${uid}-pw`} type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" aria-describedby={`${uid}-rules`} aria-invalid={touched && !strong} disabled={step === "saving"} className="h-full min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-none" style={{ color: p.text }} />
                {eye}
              </div>
              <ul id={`${uid}-rules`} className="m-0 mt-2.5 flex list-none flex-wrap gap-1.5 p-0" aria-label="Password rules">
                {rules.map((r) => (
                  <motion.li key={r.id} layout={!reduce} className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px]" style={{ background: r.ok ? `color-mix(in srgb, ${p.ok} 12.2%, transparent)` : p.chip, color: r.ok ? p.ok : p.muted }} animate={{ scale: r.ok && !reduce ? [1, 1.06, 1] : 1 }} transition={{ duration: 0.25 }}>
                    {r.ok ? "✓" : "·"} {r.label}
                    <span className="sr-only">{r.ok ? " met" : " not met"}</span>
                  </motion.li>
                ))}
              </ul>

              <label htmlFor={`${uid}-cf`} className="mt-5 block text-[13px] font-medium">
                Confirm password
              </label>
              <div className={cn(fieldWrap, "mt-1.5 pr-3")} style={{ borderColor: confirm && !matches ? (touched ? p.error : p.fieldBorder) : matches ? p.ok : p.fieldBorder, background: p.field, ["--f" as string]: matches ? p.ok : p.focus }}>
                <input id={`${uid}-cf`} type={show ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" aria-describedby={`${uid}-match`} aria-invalid={touched && !matches} disabled={step === "saving"} className="h-full min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-none" style={{ color: p.text }} />
                <AnimatePresence>
                  {matches && (
                    <motion.svg key="m" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={p.ok} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={reduce ? undefined : { scale: 0.4, opacity: 0 }} aria-hidden="true">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </div>
              <p id={`${uid}-match`} className="m-0 mt-1.5 min-h-[18px] text-[12.5px]" style={{ color: matches ? p.ok : confirm ? (touched ? p.error : p.muted) : p.faint }} aria-live="polite">
                {matches ? "Passwords match" : confirm ? (pw.startsWith(confirm) ? "Keep typing…" : "Doesn't match the new password") : "Type it again to make sure"}
              </p>

              <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[13px] has-[:focus-visible]:underline" style={{ color: p.muted }}>
                <input type="checkbox" checked={signOut} onChange={(e) => setSignOut(e.target.checked)} className="mt-0.5 h-4 w-4 cursor-pointer" style={{ accentColor: p.primary }} />
                <span>
                  Sign out of all other devices
                  <span className="block text-[12px]" style={{ color: p.faint }}>
                    Recommended if you think someone else knows your password.
                  </span>
                </span>
              </label>

              <button type="submit" disabled={step === "saving" || (touched && !canSave)} className={primary} style={{ background: p.primary, color: p.onPrimary, ...ring }}>
                {step === "saving" && <motion.span className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-hidden="true" />}
                {step === "saving" ? "Updating…" : "Update password"}
              </button>
              <p className="m-0 mt-4 text-center text-[12px] tabular-nums" style={{ color: left < 300 ? p.warn : p.faint }} aria-live="off">
                This link expires in {clock(left)}
              </p>
            </motion.form>
          )}

          {step === "done" && (
            <motion.div key="done" {...fade} className="flex flex-col items-center py-4 text-center" role="status">
              <span className="relative grid h-16 w-16 place-items-center">
                <svg className="absolute inset-0" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
                  <circle cx="32" cy="32" r="29" fill="none" stroke={p.chip} strokeWidth="3" />
                  <motion.circle cx="32" cy="32" r="29" fill="none" stroke={p.ok} strokeWidth="3" strokeLinecap="round" transform="rotate(-90 32 32)" initial={{ pathLength: 1 }} animate={{ pathLength: redirect / 3 }} transition={{ duration: reduce ? 0 : 1, ease: "linear" }} />
                </svg>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={p.ok} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} />
                </svg>
              </span>
              <h2 className="m-0 mt-5 text-[22px] font-semibold tracking-[-0.02em]">Password updated</h2>
              <p className="m-0 mt-2 text-[14px] leading-relaxed" style={{ color: p.muted }}>
                {signOut ? "Other devices have been signed out. " : ""}
                {redirect > 0 ? `Signing you in in ${redirect}…` : "You're signed in."}
              </p>
              <button type="button" onClick={() => (onContinue ? onContinue() : setRedirect(0))} className={primary} style={{ background: p.primary, color: p.onPrimary, ...ring }}>
                Continue now
              </button>
            </motion.div>
          )}

          {(step === "expired" || step === "sent") && (
            <motion.div key={step} {...fade}>
              {step === "expired" ? tile("M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", p.warn) : tile("M3 7l9 6 9-6M3 6h18v12H3z", p.ok)}
              <h2 className="m-0 mt-5 text-[22px] font-semibold tracking-[-0.02em]">{step === "expired" ? "This link has expired" : "Check your email"}</h2>
              <p className="m-0 mt-1.5 text-[14px] leading-relaxed" style={{ color: p.muted }} aria-live="polite">
                {step === "expired" ? (
                  "Reset links work for 30 minutes and only once. Send yourself a new one."
                ) : (
                  <>
                    We sent a new link to <span style={{ color: p.text }}>{email}</span>. It works for 30 minutes.
                  </>
                )}
              </p>
              {step === "expired" ? (
                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    requestLink();
                  }}
                >
                  <label htmlFor={`${uid}-em`} className="mt-6 block text-[13px] font-medium">
                    Email
                  </label>
                  <div className={cn(fieldWrap, "mt-1.5 pr-3.5")} style={{ borderColor: email && !EMAIL.test(email) ? p.error : p.fieldBorder, background: p.field, ["--f" as string]: p.focus }}>
                    <input id={`${uid}-em`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" aria-invalid={!!email && !EMAIL.test(email)} className="h-full min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-none" style={{ color: p.text }} />
                  </div>
                  <button type="submit" disabled={!EMAIL.test(email) || cooldown > 0} className={primary} style={{ background: p.primary, color: p.onPrimary, ...ring }}>
                    Send a new link
                  </button>
                </form>
              ) : (
                <>
                  <ol className="m-0 mt-5 flex list-none flex-col gap-2 rounded-xl p-3.5 text-[12.5px]" style={{ background: p.chip, color: p.muted }}>
                    {["Open the newest email from Atlantique", "Click Reset password within 30 minutes", "Choose a new password"].map((s, i) => (
                      <li key={s} className="flex gap-2.5">
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold" style={{ background: p.panel, color: p.text }}>
                          {i + 1}
                        </span>
                        {s}
                      </li>
                    ))}
                  </ol>
                  <div className="mt-5 flex items-center justify-between text-[13px]">
                    <button type="button" onClick={() => setStep("expired")} className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-[13px] underline underline-offset-2", focus)} style={{ color: p.muted, ...ring }}>
                      Use another email
                    </button>
                    {cooldown > 0 ? (
                      <span className="tabular-nums" style={{ color: p.faint }}>
                        Resend in {clock(cooldown)}
                      </span>
                    ) : (
                      <button type="button" onClick={requestLink} className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-[13px] font-medium underline underline-offset-2", focus)} style={{ color: p.text, ...ring }}>
                        Resend link
                      </button>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mt-6 border-t pt-4 text-center text-[13px]" style={{ borderColor: p.border }}>
          <a href="#" className={cn("rounded no-underline", focus)} style={{ color: p.muted, ...ring }}>
            ← Back to sign in
          </a>
        </div>
      </motion.div>
    </section>
  );
}

export default ResetPasswordCard;
