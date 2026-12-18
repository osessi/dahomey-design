"use client";

/**
 * Money Transfer Form, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Account {
  id: string;
  label: string;
  last4: string;
  balance: number;
}
interface Payee {
  id: string;
  name: string;
  iban: string;
  color: string;
}

export interface TransferValue {
  from: string;
  to: { name: string; iban: string };
  amount: number;
  speed: "instant" | "standard";
  reference: string;
  when: "now" | "monthly";
}

export interface MoneyTransferFormProps {
  accounts?: Account[];
  payees?: Payee[];
  currency?: string;
  /** Return a Promise; the confirm step waits for it. */
  onSend?: (v: TransferValue) => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 4%, transparent)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", input: "var(--surface-1)", track: "color-mix(in srgb, var(--foreground) 10%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", red: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 3.5%, transparent)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", input: "var(--background)", track: "color-mix(in srgb, var(--foreground) 10%, transparent)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", red: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};
const ACCOUNTS: Account[] = [
  { id: "main", label: "Main account", last4: "4821", balance: 3482.16 },
  { id: "savings", label: "Savings", last4: "0912", balance: 12050 },
];
const PAYEES: Payee[] = [
  { id: "p1", name: "Mariam Houngbo", iban: "DE89 3704 0044 0532 0130 00", color: "var(--brand-2)" },
  { id: "p2", name: "Altbau Living", iban: "DE12 5001 0517 5407 3249 31", color: "var(--primary)" },
  { id: "p3", name: "Ezin Tchibozo", iban: "NL91 ABNA 0417 1643 00", color: "var(--brand-3)" },
  { id: "p4", name: "Kornblume Bakery", iban: "DE44 1001 1001 2620 6143 83", color: "var(--primary)" },
];
const FEES = { instant: 0.5, standard: 0 };
const fmtIban = (s: string) =>
  s
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 34)
    .replace(/(.{4})/g, "$1 ")
    .trim();
const ibanOk = (s: string) => {
  const raw = s.replace(/\s/g, "");
  return /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(raw);
};
const initials = (n: string) =>
  n
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

export function MoneyTransferForm({ accounts = ACCOUNTS, payees = PAYEES, currency = "€", onSend, theme: themeProp, className }: MoneyTransferFormProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [step, setStep] = React.useState<"form" | "review" | "sent">("form");
  const [from, setFrom] = React.useState(accounts[0]?.id ?? "");
  const [payee, setPayee] = React.useState<string | null>(null);
  const [newName, setNewName] = React.useState("");
  const [newIban, setNewIban] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [speed, setSpeed] = React.useState<"instant" | "standard">("instant");
  const [reference, setReference] = React.useState("");
  const [when, setWhen] = React.useState<"now" | "monthly">("now");
  const [touched, setTouched] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const hold = useMotionValue(0);
  const holdWidth = useTransform(hold, (v) => `${v * 100}%`);
  const holdAnim = React.useRef<ReturnType<typeof animate> | null>(null);

  const acct = accounts.find((a) => a.id === from) ?? accounts[0];
  const chosen = payees.find((x) => x.id === payee) ?? null;
  const isNew = payee === "new";
  const to = chosen ? { name: chosen.name, iban: chosen.iban } : { name: newName.trim(), iban: newIban };
  const value = Number(amount.replace(",", ".")) || 0;
  const fee = FEES[speed];
  const errors = {
    to: !chosen && !(isNew && to.name.length > 1 && ibanOk(newIban)) ? (isNew ? (to.name.length < 2 ? "Enter the recipient's name" : "Check the IBAN, it looks incomplete") : "Choose who to pay") : null,
    amount: value <= 0 ? "Enter an amount" : value + fee > acct.balance ? `That's more than your ${acct.label.toLowerCase()} balance` : null,
  };
  const valid = !errors.to && !errors.amount;
  const money = (n: number) => `${currency}${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const startHold = () => {
    if (sending) return;
    holdAnim.current?.stop();
    holdAnim.current = animate(hold, 1, {
      duration: reduce ? 0 : 1.1,
      ease: "linear",
      onComplete: async () => {
        setSending(true);
        try {
          await (onSend ? onSend({ from, to, amount: value, speed, reference: reference.trim(), when }) : new Promise((r) => setTimeout(r, reduce ? 0 : 600)));
          setStep("sent");
        } finally {
          setSending(false);
          hold.set(0);
        }
      },
    });
  };
  const cancelHold = () => {
    if (sending) return;
    holdAnim.current?.stop();
    holdAnim.current = animate(hold, 0, { duration: reduce ? 0 : 0.25 });
  };
  const reset = () => {
    setStep("form");
    setPayee(null);
    setAmount("");
    setReference("");
    setNewName("");
    setNewIban("");
    setTouched(false);
    setWhen("now");
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const label = "mb-1.5 block text-[12.5px] font-medium";
  const input = "h-10 w-full rounded-lg border px-3 text-[13.5px] outline-none focus-visible:ring-2";
  const inputStyle = { borderColor: p.border, background: p.input, color: p.text, ...ring };
  const seg = (on: boolean) => ({ borderColor: on ? p.text : p.border, background: on ? p.well : "transparent", color: p.text, ...ring });
  const slide = reduce ? {} : { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 }, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-xl px-4 py-10">
        <div className="overflow-hidden rounded-xl border" style={{ background: p.card, borderColor: p.border }}>
          <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: p.border }}>
            <h2 className="m-0 text-[16px] font-semibold">{step === "sent" ? "Transfer sent" : step === "review" ? "Review transfer" : "Send money"}</h2>
            <ol className="m-0 flex list-none gap-1.5 p-0" aria-label="Progress">
              {(["form", "review", "sent"] as const).map((s, i) => {
                const idx = ["form", "review", "sent"].indexOf(step);
                return <li key={s} aria-current={s === step ? "step" : undefined} className="h-1.5 rounded-full transition-all duration-300" style={{ width: s === step ? 20 : 6, background: i <= idx ? p.text : p.track }} />;
              })}
            </ol>
          </div>

          <AnimatePresence mode="popLayout" initial={false}>
            {step === "form" && (
              <motion.form
                key="form"
                {...slide}
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  setTouched(true);
                  if (valid) setStep("review");
                }}
                className="flex flex-col gap-5 p-5"
              >
                <fieldset className="m-0 border-0 p-0">
                  <legend className={label}>From</legend>
                  <div className="grid grid-cols-1 gap-2 @[420px]:grid-cols-2">
                    {accounts.map((a) => (
                      <label key={a.id} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border p-3 has-[:focus-visible]:ring-2")} style={seg(from === a.id)}>
                        <input type="radio" name={`${uid}-from`} checked={from === a.id} onChange={() => setFrom(a.id)} className="sr-only" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium">{a.label}</span>
                          <span className="block text-[11.5px]" style={{ color: p.faint }}>
                            •• {a.last4}
                          </span>
                        </span>
                        <span className="text-[13px] font-medium tabular-nums">{money(a.balance)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="m-0 border-0 p-0">
                  <legend className={label}>To</legend>
                  <div className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none]" role="radiogroup" aria-label="Saved recipients">
                    {payees.map((x) => (
                      <button key={x.id} type="button" role="radio" aria-checked={payee === x.id} onClick={() => setPayee(x.id)} className={cn("flex w-16 shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl border-0 bg-transparent p-1", focus)} style={{ color: p.text, ...ring }}>
                        <span className="relative grid h-11 w-11 place-items-center rounded-full text-[13px] font-semibold text-foreground transition-shadow" style={{ background: x.color, boxShadow: payee === x.id ? `0 0 0 2px ${p.card}, 0 0 0 4px ${p.text}` : "none" }}>
                          {initials(x.name)}
                        </span>
                        <span className="w-full truncate text-center text-[11px]" style={{ color: payee === x.id ? p.text : p.muted }}>
                          {x.name.split(" ")[0]}
                        </span>
                      </button>
                    ))}
                    <button type="button" role="radio" aria-checked={isNew} onClick={() => setPayee("new")} className={cn("flex w-16 shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl border-0 bg-transparent p-1", focus)} style={{ color: p.text, ...ring }}>
                      <span className="grid h-11 w-11 place-items-center rounded-full border border-dashed text-[18px]" style={{ borderColor: isNew ? p.text : p.faint, color: p.muted }}>
                        +
                      </span>
                      <span className="text-[11px]" style={{ color: isNew ? p.text : p.muted }}>
                        New
                      </span>
                    </button>
                  </div>
                  <AnimatePresence initial={false} mode="popLayout">
                    {chosen && (
                      <motion.p key={chosen.id} initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="m-0 mt-2 font-mono text-[12px]" style={{ color: p.muted }}>
                        {chosen.name} · {chosen.iban}
                      </motion.p>
                    )}
                    {isNew && (
                      <motion.div key="new" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} className="overflow-hidden">
                        <div className="mt-2 grid grid-cols-1 gap-2 pb-0.5 @[420px]:grid-cols-[1fr_1.4fr]">
                          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Full name" aria-label="Recipient name" autoComplete="off" className={input} style={inputStyle} />
                          <div className="relative">
                            <input value={newIban} onChange={(e) => setNewIban(fmtIban(e.target.value))} placeholder="IBAN" aria-label="IBAN" inputMode="text" autoComplete="off" spellCheck={false} className={cn(input, "pr-9 font-mono text-[13px]")} style={inputStyle} />
                            {ibanOk(newIban) && (
                              <motion.span initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} className="absolute top-1/2 right-3 -translate-y-1/2 text-[13px]" style={{ color: p.green }} aria-label="IBAN looks valid">
                                ✓
                              </motion.span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {touched && errors.to && (
                    <p className="m-0 mt-1.5 text-[12px]" role="alert" style={{ color: p.red }}>
                      {errors.to}
                    </p>
                  )}
                </fieldset>

                <div>
                  <label htmlFor={`${uid}-amt`} className={label}>
                    Amount
                  </label>
                  <div className="flex items-baseline gap-1 border-b pb-1.5 focus-within:border-current" style={{ borderColor: touched && errors.amount ? p.red : p.border }}>
                    <span className="text-[28px] font-semibold" style={{ color: amount ? p.text : p.faint }}>
                      {currency}
                    </span>
                    <input id={`${uid}-amt`} value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, "").slice(0, 9))} inputMode="decimal" placeholder="0.00" aria-invalid={!!(touched && errors.amount) || undefined} className="w-full min-w-0 border-0 bg-transparent p-0 text-[32px] font-semibold tracking-[-0.02em] tabular-nums outline-none" style={{ color: p.text }} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {[20, 50, 100, 250].map((n) => (
                      <button key={n} type="button" onClick={() => setAmount(String(n))} className={cn("h-7 cursor-pointer rounded-full border px-2.5 text-[12px] tabular-nums", focus)} style={{ borderColor: p.border, background: "transparent", color: p.muted, ...ring }}>
                        {currency}
                        {n}
                      </button>
                    ))}
                    <span className="ml-auto text-[11.5px] tabular-nums" style={{ color: touched && errors.amount ? p.red : p.faint }} role={touched && errors.amount ? "alert" : undefined}>
                      {touched && errors.amount ? errors.amount : `Available ${money(acct.balance)}`}
                    </span>
                  </div>
                </div>

                <fieldset className="m-0 border-0 p-0">
                  <legend className={label}>Speed</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {(["instant", "standard"] as const).map((s) => (
                      <label key={s} className="cursor-pointer rounded-xl border p-3 has-[:focus-visible]:ring-2" style={seg(speed === s)}>
                        <input type="radio" name={`${uid}-speed`} checked={speed === s} onChange={() => setSpeed(s)} className="sr-only" />
                        <span className="flex items-baseline justify-between text-[13px] font-medium">
                          {s === "instant" ? "Instant" : "Standard"}
                          <span className="text-[12px] font-normal tabular-nums" style={{ color: p.muted }}>
                            {FEES[s] ? money(FEES[s]) : "Free"}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[11.5px]" style={{ color: p.faint }}>
                          {s === "instant" ? "Arrives in seconds" : "Arrives next business day"}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 gap-3 @[420px]:grid-cols-[1.4fr_1fr]">
                  <div>
                    <label htmlFor={`${uid}-ref`} className={label}>
                      Reference <span style={{ color: p.faint }}>(optional)</span>
                    </label>
                    <input id={`${uid}-ref`} value={reference} onChange={(e) => setReference(e.target.value.slice(0, 140))} placeholder="e.g. Dinner on Friday" className={input} style={inputStyle} />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-when`} className={label}>
                      When
                    </label>
                    <select id={`${uid}-when`} value={when} onChange={(e) => setWhen(e.target.value as "now" | "monthly")} className={cn(input, "cursor-pointer")} style={inputStyle}>
                      <option value="now">Send now</option>
                      <option value="monthly">Every month</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className={cn("h-11 cursor-pointer rounded-xl border-0 text-[14px] font-semibold transition-opacity", focus, !valid && "opacity-50")} style={{ background: p.on, color: p.onText, ...ring }}>
                  Review {value > 0 ? money(value + fee) : ""}
                </button>
              </motion.form>
            )}

            {step === "review" && (
              <motion.div key="review" {...slide} className="flex flex-col gap-4 p-5">
                <div className="flex flex-col items-center py-2 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full text-[17px] font-semibold text-foreground" style={{ background: chosen?.color ?? p.muted }} aria-hidden="true">
                    {initials(to.name || "?")}
                  </span>
                  <p className="m-0 mt-3 text-[13px]" style={{ color: p.muted }}>
                    You&apos;re sending
                  </p>
                  <p className="m-0 mt-0.5 text-[34px] font-semibold tracking-[-0.02em] tabular-nums">{money(value)}</p>
                  <p className="m-0 text-[13px]" style={{ color: p.muted }}>
                    to <span style={{ color: p.text }}>{to.name}</span>
                  </p>
                </div>
                <dl className="m-0 divide-y rounded-xl border text-[13px]" style={{ borderColor: p.border }}>
                  {[
                    ["From", `${acct.label} •• ${acct.last4}`],
                    ["IBAN", to.iban],
                    ["Speed", speed === "instant" ? "Instant · arrives in seconds" : "Standard · next business day"],
                    ["Fee", fee ? money(fee) : "Free"],
                    ...(reference.trim() ? [["Reference", reference.trim()]] : []),
                    ...(when === "monthly" ? [["Repeats", "Every month on this date"]] : []),
                    ["Total", money(value + fee)],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 px-4 py-2.5" style={{ borderColor: p.border }}>
                      <dt style={{ color: p.faint }}>{k}</dt>
                      <dd className={cn("m-0 text-right", k === "IBAN" && "font-mono text-[12px]", k === "Total" && "font-semibold")}>{v}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  onPointerDown={startHold}
                  onPointerUp={cancelHold}
                  onPointerLeave={cancelHold}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !e.repeat && (e.preventDefault(), startHold())}
                  onKeyUp={(e) => (e.key === "Enter" || e.key === " ") && cancelHold()}
                  aria-label={`Hold to send ${money(value + fee)}`}
                  className={cn("relative h-12 cursor-pointer overflow-hidden rounded-xl border-0 text-[14px] font-semibold select-none", focus)}
                  style={{ background: p.track, color: p.text, touchAction: "none", ...ring }}
                >
                  <motion.span className="absolute inset-y-0 left-0" style={{ width: holdWidth, background: p.green }} aria-hidden="true" />
                  <span className="relative flex items-center justify-center gap-2" style={{ mixBlendMode: "normal" }}>
                    {sending ? (
                      <>
                        <motion.span className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      `Hold to send ${money(value + fee)}`
                    )}
                  </span>
                </button>
                <button type="button" onClick={() => setStep("form")} className={cn("h-9 cursor-pointer rounded-lg border-0 bg-transparent text-[13px]", focus)} style={{ color: p.muted, ...ring }}>
                  ← Edit details
                </button>
              </motion.div>
            )}

            {step === "sent" && (
              <motion.div key="sent" {...slide} role="status" className="flex flex-col items-center p-6 text-center">
                <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
                  <motion.circle cx="36" cy="36" r="32" fill="none" stroke={p.green} strokeWidth="3" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
                  <motion.path d="M23 37l9 9 17-19" fill="none" stroke={p.green} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: reduce ? 0 : 0.45 }} />
                </svg>
                <p className="m-0 mt-4 text-[28px] font-semibold tracking-[-0.02em] tabular-nums">{money(value)}</p>
                <p className="m-0 mt-1 text-[13.5px]" style={{ color: p.muted }}>
                  {speed === "instant" ? "is on its way to" : "will arrive tomorrow for"} {to.name}
                  {when === "monthly" ? ", and repeats monthly" : ""}.
                </p>
                <div className="mt-5 w-full rounded-xl p-3.5 text-left text-[12.5px]" style={{ background: p.well }}>
                  <div className="flex justify-between">
                    <span style={{ color: p.faint }}>New balance</span>
                    <span className="tabular-nums">{money(acct.balance - value - fee)}</span>
                  </div>
                  <div className="mt-1.5 flex justify-between">
                    <span style={{ color: p.faint }}>Reference</span>
                    <span className="font-mono">TRX-{String(Math.round(value * 100)).padStart(6, "0")}</span>
                  </div>
                </div>
                <div className="mt-4 flex w-full gap-2">
                  <button type="button" className={cn("h-10 flex-1 cursor-pointer rounded-lg border bg-transparent text-[13px] font-medium", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
                    Share receipt
                  </button>
                  <button type="button" onClick={reset} className={cn("h-10 flex-1 cursor-pointer rounded-lg border-0 text-[13px] font-medium", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                    New transfer
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default MoneyTransferForm;
