"use client";

/**
 * OTP / Verification Code Block, from ReactFrame (https://reactframe.com).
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

type Method = "sms" | "app" | "email";

export interface OtpVerificationBlockProps {
  phone?: string;
  email?: string;
  length?: number;
  /** Return true when the code is right. Defaults to comparing with demoCode. */
  onVerify?: (code: string, method: Method, trustDevice: boolean) => Promise<boolean> | boolean;
  onResend?: (method: Method) => void;
  demoCode?: string;
  recoveryCode?: string;
  maxAttempts?: number;
  resendSeconds?: number;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", faint: "color-mix(in srgb, var(--foreground) 30%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", field: "color-mix(in srgb, var(--foreground) 3%, transparent)", fieldBorder: "color-mix(in srgb, var(--foreground) 12%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)", primary: "var(--foreground)", onPrimary: "var(--background)", seg: "color-mix(in srgb, var(--foreground) 5%, transparent)", error: "var(--destructive)", ok: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--surface-2)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", faint: "color-mix(in srgb, var(--foreground) 30%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", field: "var(--surface-1)", fieldBorder: "color-mix(in srgb, var(--foreground) 16%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)", primary: "var(--foreground)", onPrimary: "var(--surface-1)", seg: "color-mix(in srgb, var(--foreground) 5%, transparent)", error: "var(--destructive)", ok: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};

const METHODS: { id: Method; label: string }[] = [
  { id: "sms", label: "Text message" },
  { id: "app", label: "Authenticator" },
  { id: "email", label: "Email" },
];
const mask = (v: string, kind: "phone" | "email") => (kind === "phone" ? `•••• ${v.replace(/\D/g, "").slice(-4)}` : v.replace(/^(.)(.*)(@.*)$/, (_, a: string, b: string, c: string) => `${a}${"•".repeat(Math.min(6, b.length))}${c}`));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function OtpVerificationBlock({ phone = "+49 151 2234 4821", email = "lena@example.com", length = 6, onVerify, onResend, demoCode = "428617", recoveryCode = "4F7Q-2KXM", maxAttempts = 3, resendSeconds = 30, theme: themeProp, className }: OtpVerificationBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [method, setMethod] = React.useState<Method>("sms");
  const [digits, setDigits] = React.useState<string[]>(() => Array(length).fill(""));
  const [status, setStatus] = React.useState<"idle" | "checking" | "error" | "locked" | "done">("idle");
  const [attempts, setAttempts] = React.useState(0);
  const [resendLeft, setResendLeft] = React.useState(resendSeconds);
  const [lockLeft, setLockLeft] = React.useState(0);
  const [appTick, setAppTick] = React.useState(0);
  const [trust, setTrust] = React.useState(true);
  const [recovery, setRecovery] = React.useState(false);
  const [recoveryText, setRecoveryText] = React.useState("");
  const [toast, setToast] = React.useState<string | null>(null);
  const [shake, setShake] = React.useState(0);
  const boxes = React.useRef<(HTMLInputElement | null)[]>([]);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // One clock drives the resend cooldown, the lockout and the authenticator ring.
  React.useEffect(() => {
    if (status === "done") return;
    const id = setInterval(() => {
      setResendLeft((s) => Math.max(0, s - 1));
      setLockLeft((s) => Math.max(0, s - 1));
      setAppTick((t) => (t + 1) % 30);
    }, 1000);
    return () => clearInterval(id);
  }, [status]);
  React.useEffect(() => {
    if (status === "locked" && lockLeft === 0) {
      const t = setTimeout(() => {
        setStatus("idle");
        setAttempts(0);
        boxes.current[0]?.focus();
      }, 0);
      return () => clearTimeout(t);
    }
  }, [status, lockLeft]);
  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const reset = (focus = true) => {
    setDigits(Array(length).fill(""));
    if (focus) requestAnimationFrame(() => boxes.current[0]?.focus());
  };
  const verify = async (code: string) => {
    setStatus("checking");
    const ok = onVerify
      ? await onVerify(code, method, trust)
      : await new Promise<boolean>((resolve) => {
          timer.current = setTimeout(() => resolve(code === demoCode || code === recoveryCode), reduce ? 0 : 750);
        });
    if (ok) {
      setStatus("done");
      return;
    }
    const n = attempts + 1;
    setAttempts(n);
    setShake((s) => s + 1);
    if (n >= maxAttempts) {
      setStatus("locked");
      setLockLeft(30);
      reset(false);
    } else {
      setStatus("error");
      reset();
    }
  };
  const fill = (start: number, chars: string) => {
    const clean = chars.replace(/\D/g, "").slice(0, length - start);
    if (!clean) return;
    const next = [...digits];
    [...clean].forEach((c, i) => (next[start + i] = c));
    setDigits(next);
    if (status === "error") setStatus("idle");
    const end = Math.min(start + clean.length, length - 1);
    boxes.current[end]?.focus();
    if (next.every(Boolean)) void verify(next.join(""));
  };
  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (next[i]) next[i] = "";
      else if (i > 0) {
        next[i - 1] = "";
        boxes.current[i - 1]?.focus();
      }
      setDigits(next);
    } else if (e.key === "ArrowLeft" && i > 0) boxes.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < length - 1) boxes.current[i + 1]?.focus();
  };
  const switchMethod = (m: Method) => {
    setMethod(m);
    setRecovery(false);
    if (status === "error") setStatus("idle");
    reset();
    if (m !== "app") setResendLeft(resendSeconds);
  };
  const resend = () => {
    setResendLeft(resendSeconds);
    setToast(`New code sent to ${method === "sms" ? mask(phone, "phone") : mask(email, "email")}`);
    onResend?.(method);
    reset();
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.panel } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const busy = status === "checking";
  const locked = status === "locked";
  const left = maxAttempts - attempts;
  const sentTo = method === "sms" ? mask(phone, "phone") : method === "email" ? mask(email, "email") : null;
  const recoveryOk = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(recoveryText.trim().toUpperCase());

  return (
    <section className={cn("@container grid min-h-[640px] w-full place-items-center px-4 py-12", className)} style={{ background: p.bg, color: p.text }}>
      <motion.div layout={!reduce} transition={{ duration: 0.25 }} className="w-full max-w-[400px] rounded-xl border p-6 @[480px]:p-8" style={{ background: p.panel, borderColor: p.border }}>
        <AnimatePresence mode="wait" initial={false}>
          {status === "done" ? (
            <motion.div key="done" initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-4 text-center" role="status">
              <motion.span className="grid h-14 w-14 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${p.ok} 13.3%, transparent)`, color: p.ok }} initial={reduce ? false : { scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 16 }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.1 }} />
                </svg>
              </motion.span>
              <h2 className="m-0 mt-5 text-[22px] font-semibold tracking-[-0.02em]">You&apos;re verified</h2>
              <p className="m-0 mt-2 text-[14px] leading-relaxed" style={{ color: p.muted }}>
                {trust ? "We won't ask for a code on this device for 30 days." : "We'll ask for a code next time you sign in."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatus("idle");
                  setAttempts(0);
                  setRecovery(false);
                  setRecoveryText("");
                  reset();
                }}
                className={cn("mt-6 h-11 w-full cursor-pointer rounded-xl border-0 text-[14px] font-semibold", focus)}
                style={{ background: p.primary, color: p.onPrimary, ...ring }}
              >
                Continue to dashboard
              </button>
            </motion.div>
          ) : (
            <motion.div key="form" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }}>
              <span className="grid h-11 w-11 place-items-center rounded-xl border" style={{ borderColor: p.border, color: p.text }} aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3 4.5 6v5.5c0 4.3 3.1 8.2 7.5 9.5 4.4-1.3 7.5-5.2 7.5-9.5V6L12 3Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <h2 className="m-0 mt-5 text-[22px] font-semibold tracking-[-0.02em]">Two-step verification</h2>
              <p className="m-0 mt-1.5 text-[14px] leading-relaxed" style={{ color: p.muted }} aria-live="polite">
                {recovery ? "Enter one of the recovery codes you saved when you set up two-step verification." : sentTo ? (
                  <>
                    Enter the {length}-digit code we sent to <span style={{ color: p.text }}>{sentTo}</span>.
                  </>
                ) : (
                  "Open your authenticator app and enter the current code for Atlantique."
                )}
              </p>

              {!recovery && (
                <div role="radiogroup" aria-label="Where to get the code" className="mt-5 grid grid-cols-3 rounded-xl p-1" style={{ background: p.seg }}>
                  {METHODS.map((m) => (
                    <button key={m.id} type="button" role="radio" aria-checked={method === m.id} onClick={() => switchMethod(m.id)} disabled={busy} className={cn("relative h-8 cursor-pointer rounded-lg border-0 bg-transparent px-1 text-[12px] font-medium disabled:cursor-wait", focus)} style={{ color: method === m.id ? p.text : p.muted, ...ring }}>
                      {method === m.id && <motion.span layoutId={`${uid}-m`} className="absolute inset-0 rounded-lg border" style={{ background: p.panel, borderColor: p.border }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 38 }} />}
                      <span className="relative">{m.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {recovery ? (
                <form
                  className="mt-5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (recoveryOk && !busy && !locked) void verify(recoveryText.trim().toUpperCase());
                  }}
                >
                  <label htmlFor={`${uid}-rc`} className="text-[13px] font-medium">
                    Recovery code
                  </label>
                  <input id={`${uid}-rc`} value={recoveryText} onChange={(e) => setRecoveryText(e.target.value.toUpperCase())} placeholder="XXXX-XXXX" autoComplete="off" spellCheck={false} maxLength={9} disabled={locked} className={cn("mt-1.5 h-11 w-full rounded-xl border px-3.5 font-mono text-[15px] tracking-[0.12em]", focus)} style={{ borderColor: status === "error" ? p.error : p.fieldBorder, background: p.field, color: p.text, ...ring }} />
                  <button type="submit" disabled={!recoveryOk || busy || locked} className={cn("mt-4 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-0 text-[14px] font-semibold disabled:cursor-not-allowed disabled:opacity-50", focus)} style={{ background: p.primary, color: p.onPrimary, ...ring }}>
                    {busy ? "Checking…" : "Verify"}
                  </button>
                </form>
              ) : (
                <motion.div key={shake} className="mt-5 flex items-center justify-between gap-1.5 @[400px]:gap-2" animate={shake && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : undefined} transition={{ duration: 0.35 }} role="group" aria-label={`${length}-digit code`}>
                  {digits.map((d, i) => (
                    <React.Fragment key={i}>
                      {i === length / 2 && (
                        <span className="h-px w-2 shrink-0" style={{ background: p.faint }} aria-hidden="true" />
                      )}
                      <input
                        ref={(el) => {
                          boxes.current[i] = el;
                        }}
                        value={d}
                        onChange={(e) => fill(i, e.target.value.slice(-1) || "")}
                        onPaste={(e) => {
                          e.preventDefault();
                          fill(0, e.clipboardData.getData("text"));
                        }}
                        onKeyDown={(e) => onKey(i, e)}
                        onFocus={(e) => e.currentTarget.select()}
                        inputMode="numeric"
                        autoComplete={i === 0 ? "one-time-code" : "off"}
                        maxLength={1}
                        disabled={busy || locked}
                        aria-label={`Digit ${i + 1}`}
                        aria-invalid={status === "error"}
                        className="h-12 w-full min-w-0 rounded-xl border text-center text-[20px] font-semibold tabular-nums transition-colors outline-none focus:border-[var(--f)] disabled:opacity-60 @[400px]:h-14"
                        style={{ borderColor: status === "error" ? p.error : d ? p.focus : p.fieldBorder, background: p.field, color: p.text, ["--f" as string]: p.focus, caretColor: p.text }}
                      />
                    </React.Fragment>
                  ))}
                </motion.div>
              )}

              <div className="mt-3 min-h-[20px] text-[12.5px]" aria-live="assertive">
                <AnimatePresence mode="wait" initial={false}>
                  {busy ? (
                    <motion.p key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="m-0 flex items-center gap-2" style={{ color: p.muted }}>
                      <motion.span className="h-3 w-3 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} />
                      Checking code…
                    </motion.p>
                  ) : locked ? (
                    <motion.p key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="m-0" style={{ color: p.error }}>
                      Too many attempts. Try again in {clock(lockLeft)}.
                    </motion.p>
                  ) : status === "error" ? (
                    <motion.p key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="m-0" style={{ color: p.error }}>
                      That code didn&apos;t work. {left} {left === 1 ? "attempt" : "attempts"} left.
                    </motion.p>
                  ) : !recovery && method === "app" ? (
                    <motion.p key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="m-0 flex items-center gap-2" style={{ color: p.muted }}>
                      <svg width="14" height="14" viewBox="0 0 36 36" aria-hidden="true">
                        <circle cx="18" cy="18" r="15" fill="none" stroke={p.border} strokeWidth="4" />
                        <circle cx="18" cy="18" r="15" fill="none" stroke={p.text} strokeWidth="4" strokeDasharray={94.2} strokeDashoffset={(94.2 * appTick) / 30} transform="rotate(-90 18 18)" strokeLinecap="round" />
                      </svg>
                      Codes refresh every 30 seconds · {30 - appTick}s left
                    </motion.p>
                  ) : (
                    <motion.p key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="m-0" style={{ color: p.faint }}>
                      Demo code: {demoCode.slice(0, 3)} {demoCode.slice(3)}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[13px] has-[:focus-visible]:underline" style={{ color: p.muted }}>
                <input type="checkbox" checked={trust} onChange={(e) => setTrust(e.target.checked)} className="h-4 w-4 cursor-pointer" style={{ accentColor: p.primary }} />
                Trust this device for 30 days
              </label>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-[13px]" style={{ borderColor: p.border }}>
                {recovery ? (
                  <button type="button" onClick={() => switchMethod(method)} className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-[13px] underline underline-offset-2", focus)} style={{ color: p.text, ...ring }}>
                    Use a code instead
                  </button>
                ) : method === "app" ? (
                  <span style={{ color: p.faint }}>No code? Check your app&apos;s clock.</span>
                ) : resendLeft > 0 ? (
                  <span className="tabular-nums" style={{ color: p.faint }}>
                    Resend code in {clock(resendLeft)}
                  </span>
                ) : (
                  <button type="button" onClick={resend} className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-[13px] font-medium underline underline-offset-2", focus)} style={{ color: p.text, ...ring }}>
                    Resend code
                  </button>
                )}
                {!recovery && (
                  <button
                    type="button"
                    onClick={() => {
                      setRecovery(true);
                      if (status === "error") setStatus("idle");
                    }}
                    className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-[13px]", focus)}
                    style={{ color: p.muted, ...ring }}
                  >
                    Use a recovery code
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <AnimatePresence>
        {toast && (
          <motion.div key={toast} role="status" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="mt-4 rounded-full border px-3.5 py-1.5 text-[12.5px]" style={{ background: p.panel, borderColor: p.border, color: p.text }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default OtpVerificationBlock;
