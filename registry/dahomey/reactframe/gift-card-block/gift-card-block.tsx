"use client";

/**
 * Gift Card Block, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface GiftCardOrder {
  amount: number;
  design: string;
  to: string;
  email: string;
  from: string;
  message: string;
  sendOn: "now" | "later";
}

export interface GiftCardBlockProps {
  store?: string;
  amounts?: number[];
  min?: number;
  max?: number;
  currency?: string;
  /** Demo balances for the balance checker: code → amount. */
  balances?: Record<string, number>;
  onAddToCart?: (order: GiftCardOrder) => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-1)", input: "var(--surface-1)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", error: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", input: "var(--surface-1)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", error: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const DESIGNS: { id: string; label: string; bg: string; ink: string; sub: string; deco: "rings" | "grid" | "dots" | "wave" }[] = [
  { id: "mono", label: "Mono", bg: "linear-gradient(135deg,var(--foreground),var(--foreground))", ink: "var(--surface-1)", sub: "var(--brand-3)", deco: "rings" },
  { id: "paper", label: "Paper", bg: "linear-gradient(135deg,var(--surface-2),var(--surface-3))", ink: "var(--foreground)", sub: "var(--muted-foreground)", deco: "grid" },
  { id: "dusk", label: "Dusk", bg: "var(--brand-2)", ink: "var(--surface-1)", sub: "rgba(255,255,255,0.75)", deco: "wave" },
  { id: "mint", label: "Mint", bg: "linear-gradient(135deg,var(--brand-3),var(--brand-3))", ink: "var(--foreground)", sub: "color-mix(in srgb, var(--foreground) 60%, transparent)", deco: "dots" },
];

function Deco({ kind, color }: { kind: string; color: string }) {
  if (kind === "rings")
    return (
      <svg className="absolute -right-10 -bottom-16 h-64 w-64" viewBox="0 0 200 200" fill="none" stroke={color} strokeOpacity="0.35" aria-hidden="true">
        {[30, 55, 80, 105].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} />
        ))}
      </svg>
    );
  if (kind === "grid")
    return (
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id="gc-grid" width="22" height="22" patternUnits="userSpaceOnUse">
            <path d="M22 0H0V22" fill="none" stroke={color} strokeOpacity="0.25" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#gc-grid)" />
      </svg>
    );
  if (kind === "dots")
    return (
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id="gc-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill={color} fillOpacity="0.25" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#gc-dots)" />
      </svg>
    );
  return (
    <svg className="absolute inset-x-0 bottom-0 h-1/2 w-full" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 60 C80 20 160 100 240 60 S360 30 400 50 V100 H0Z" fill="var(--surface-1)" fillOpacity="0.12" />
      <path d="M0 80 C100 50 180 110 280 75 S380 70 400 80 V100 H0Z" fill="var(--surface-1)" fillOpacity="0.12" />
    </svg>
  );
}

export function GiftCardBlock({ store = "Lagune", amounts = [25, 50, 100, 200], min = 10, max = 500, currency = "$", balances = { "NL-4821-7730": 37.5, "NL-1100-2026": 100 }, onAddToCart, theme: themeProp, className }: GiftCardBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [tab, setTab] = React.useState<"buy" | "balance">("buy");
  const [amount, setAmount] = React.useState(50);
  const [custom, setCustom] = React.useState("");
  const [design, setDesign] = React.useState(DESIGNS[0].id);
  const [o, setO] = React.useState({ to: "", email: "", from: "", message: "", sendOn: "now" as "now" | "later" });
  const [state, setState] = React.useState<"idle" | "loading" | "added">("idle");
  const [touched, setTouched] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [balance, setBalance] = React.useState<null | { ok: boolean; value?: number }>(null);
  const [checking, setChecking] = React.useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, (v) => v * -10), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, (v) => v * 12), { stiffness: 200, damping: 20 });
  const glareX = useTransform(mx, (v) => `${50 + v * 40}%`);
  const glare = useTransform(glareX, (gx) => `transparent`);

  React.useEffect(() => {
    if (state !== "added") return;
    const t = setTimeout(() => setState("idle"), 2400);
    return () => clearTimeout(t);
  }, [state]);

  const d = DESIGNS.find((x) => x.id === design) ?? DESIGNS[0];
  const customVal = Number(custom);
  const value = custom ? customVal : amount;
  const amountError = custom && (customVal < min || customVal > max) ? `Choose between ${currency}${min} and ${currency}${max}` : null;
  const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email) ? "Enter the recipient's email" : null;
  const valid = !amountError && value > 0 && !emailError && o.to.trim().length > 0;

  const add = async () => {
    setTouched(true);
    if (!valid || state === "loading") return;
    setState("loading");
    try {
      await (onAddToCart ? onAddToCart({ amount: value, design, ...o }) : new Promise((r) => setTimeout(r, reduce ? 0 : 700)));
      setState("added");
    } catch {
      setState("idle");
    }
  };
  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setChecking(true);
    setTimeout(
      () => {
        const v = balances[code.trim().toUpperCase()];
        setBalance(v !== undefined ? { ok: true, value: v } : { ok: false });
        setChecking(false);
      },
      reduce ? 0 : 700,
    );
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const input = "h-11 w-full rounded-xl border px-3.5 text-[14px] outline-none focus-visible:ring-2";
  const inputStyle = (bad?: boolean) => ({ background: p.input, borderColor: bad ? p.error : p.line, color: p.title, ...ring });
  const label = "mb-1.5 block text-[12.5px] font-medium";

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-4 py-12 @[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @[900px]:gap-12 @[640px]:px-8">
        {/* Card preview */}
        <div className="@[900px]:sticky @[900px]:top-8">
          <div
            className="mx-auto w-full max-w-[480px]"
            style={{ perspective: 1000 }}
            onPointerMove={(e) => {
              if (reduce || e.pointerType === "touch") return;
              const r = e.currentTarget.getBoundingClientRect();
              mx.set((e.clientX - r.left) / r.width - 0.5);
              my.set((e.clientY - r.top) / r.height - 0.5);
            }}
            onPointerLeave={() => {
              mx.set(0);
              my.set(0);
            }}
          >
            <motion.div className="relative aspect-[1.6] w-full overflow-hidden rounded-xl " style={{ background: d.bg, color: d.ink, rotateX: rx, rotateY: ry }} role="img" aria-label={`${d.label} gift card, ${currency}${value || 0}${o.to ? ` for ${o.to}` : ""}`}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={d.id} className="absolute inset-0" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.35 }}>
                  <Deco kind={d.deco} color={d.ink} />
                </motion.div>
              </AnimatePresence>
              <motion.span className="pointer-events-none absolute inset-0" style={{ background: glare }} aria-hidden="true" />
              <div className="absolute inset-5 flex flex-col justify-between @[480px]:inset-6">
                <div className="flex items-start justify-between">
                  <span className="text-[15px] font-semibold tracking-[-0.01em]">{store}</span>
                  <span className="text-[11px] font-medium tracking-[0.12em] uppercase" style={{ color: d.sub }}>
                    Gift card
                  </span>
                </div>
                <div>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.p key={value} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -14 }} className="m-0 text-[38px] leading-none font-semibold tracking-[-0.03em] tabular-nums @[480px]:text-[56px]">
                      {currency}
                      {value || 0}
                    </motion.p>
                  </AnimatePresence>
                  <p className="m-0 mt-2 min-h-[18px] truncate text-[13px]" style={{ color: d.sub }}>
                    {o.to ? `For ${o.to}` : "For someone special"}
                    {o.from ? ` · from ${o.from}` : ""}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
          <AnimatePresence initial={false}>
            {o.message && (
              <motion.p key="msg" initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="mx-auto mt-4 max-w-[480px] rounded-xl border px-4 py-3 text-[13.5px] italic" style={{ borderColor: p.line, color: p.body }}>
                “{o.message}”
              </motion.p>
            )}
          </AnimatePresence>
          <div role="radiogroup" aria-label="Card design" className="mx-auto mt-4 flex max-w-[480px] gap-2">
            {DESIGNS.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={design === x.id} onClick={() => setDesign(x.id)} className={cn("flex flex-1 cursor-pointer flex-col items-center gap-1.5 rounded-xl border-0 bg-transparent p-1", focus)} style={{ color: design === x.id ? p.title : p.muted, ...ring }}>
                <span className="block aspect-[1.6] w-full rounded-lg transition-shadow" style={{ background: x.bg, boxShadow: design === x.id ? `0 0 0 2px ${p.bg}, 0 0 0 4px ${p.title}` : "none" }} />
                <span className="text-[11.5px]">{x.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div>
          <h2 className="m-0 text-[30px] font-semibold tracking-[-0.03em] @[640px]:text-[38px]">Give the gift of choice</h2>
          <p className="m-0 mt-2 text-[14.5px]" style={{ color: p.body }}>
            Delivered by email, never expires, and works on everything in the store.
          </p>
          <div role="tablist" aria-label="Gift cards" className="mt-5 inline-flex rounded-full border p-1" style={{ borderColor: p.line }}>
            {(["buy", "balance"] as const).map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("relative h-8 cursor-pointer rounded-full border-0 bg-transparent px-4 text-[13px] font-medium", focus)} style={{ color: tab === t ? p.buttonText : p.body, ...ring }}>
                {tab === t && <motion.span layoutId={reduce ? undefined : `${uid}-tab`} className="absolute inset-0 rounded-full" style={{ background: p.buttonBg }} transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <span className="relative">{t === "buy" ? "Buy a card" : "Check balance"}</span>
              </button>
            ))}
          </div>

          {tab === "buy" ? (
            <div className="mt-6 flex flex-col gap-5">
              <fieldset className="m-0 border-0 p-0">
                <legend className={label}>Amount</legend>
                <div className="flex flex-wrap gap-2">
                  {amounts.map((a) => {
                    const on = !custom && amount === a;
                    return (
                      <button
                        key={a}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          setAmount(a);
                          setCustom("");
                        }}
                        className={cn("h-11 min-w-[72px] cursor-pointer rounded-xl border px-4 text-[14px] font-medium tabular-nums transition-colors", focus)}
                        style={{ borderColor: on ? p.title : p.line, background: on ? p.buttonBg : "transparent", color: on ? p.buttonText : p.title, ...ring }}
                      >
                        {currency}
                        {a}
                      </button>
                    );
                  })}
                  <label className="flex h-11 min-w-[130px] flex-1 items-center rounded-xl border px-3 focus-within:ring-2" style={inputStyle(!!amountError)}>
                    <span style={{ color: p.muted }}>{currency}</span>
                    <input value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" placeholder={`Other (${min}–${max})`} aria-label="Custom amount" className="h-full min-w-0 flex-1 border-0 bg-transparent px-1.5 text-[14px] tabular-nums outline-none" style={{ color: p.title }} />
                  </label>
                </div>
                {amountError && (
                  <p className="m-0 mt-1.5 text-[12px]" role="alert" style={{ color: p.error }}>
                    {amountError}
                  </p>
                )}
              </fieldset>
              <div className="grid grid-cols-1 gap-3 @[560px]:grid-cols-2">
                <div>
                  <label htmlFor={`${uid}-to`} className={label}>
                    Recipient name
                  </label>
                  <input id={`${uid}-to`} value={o.to} onChange={(e) => setO((s) => ({ ...s, to: e.target.value.slice(0, 30) }))} placeholder="Sam" className={input} style={inputStyle(touched && !o.to.trim())} />
                </div>
                <div>
                  <label htmlFor={`${uid}-email`} className={label}>
                    Recipient email
                  </label>
                  <input id={`${uid}-email`} type="email" value={o.email} onChange={(e) => setO((s) => ({ ...s, email: e.target.value }))} placeholder="sam@example.com" aria-invalid={(touched && !!emailError) || undefined} className={input} style={inputStyle(touched && !!emailError)} />
                </div>
                <div>
                  <label htmlFor={`${uid}-from`} className={label}>
                    From
                  </label>
                  <input id={`${uid}-from`} value={o.from} onChange={(e) => setO((s) => ({ ...s, from: e.target.value.slice(0, 30) }))} placeholder="Your name" className={input} style={inputStyle()} />
                </div>
                <div>
                  <span className={label} id={`${uid}-when`}>
                    Send
                  </span>
                  <div role="radiogroup" aria-labelledby={`${uid}-when`} className="grid h-11 grid-cols-2 rounded-xl border p-1" style={{ borderColor: p.line }}>
                    {(["now", "later"] as const).map((w) => (
                      <button key={w} type="button" role="radio" aria-checked={o.sendOn === w} onClick={() => setO((s) => ({ ...s, sendOn: w }))} className={cn("cursor-pointer rounded-lg border-0 text-[13px] font-medium", focus)} style={{ background: o.sendOn === w ? p.line : "transparent", color: o.sendOn === w ? p.title : p.muted, ...ring }}>
                        {w === "now" ? "Right away" : "On a date"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label htmlFor={`${uid}-msg`} className={label}>
                  Message <span style={{ color: p.muted }}>(optional)</span>
                </label>
                <textarea id={`${uid}-msg`} value={o.message} onChange={(e) => setO((s) => ({ ...s, message: e.target.value.slice(0, 140) }))} rows={2} placeholder="Happy birthday! Treat yourself." className="w-full resize-none rounded-xl border px-3.5 py-2.5 text-[14px] outline-none focus-visible:ring-2" style={inputStyle()} />
              </div>
              <button type="button" onClick={add} aria-live="polite" className={cn("flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 text-[15px] font-semibold", focus)} style={{ background: state === "added" ? p.accent : p.buttonBg, color: state === "added" ? "var(--foreground)" : p.buttonText, opacity: valid || state !== "idle" ? 1 : 0.7, transition: "background-color .25s", ...ring }}>
                {state === "loading" ? <motion.span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-label="Adding" /> : state === "added" ? "✓ Gift card added to cart" : `Add to cart · ${currency}${(value || 0).toFixed(2)}`}
              </button>
              {touched && !valid && (
                <p className="m-0 -mt-3 text-center text-[12px]" role="alert" style={{ color: p.error }}>
                  {amountError ?? (!o.to.trim() ? "Add the recipient's name" : emailError)}
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={check} className="mt-6 flex flex-col gap-4">
              <div>
                <label htmlFor={`${uid}-code`} className={label}>
                  Gift card code
                </label>
                <div className="flex gap-2">
                  <input
                    id={`${uid}-code`}
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.toUpperCase().slice(0, 14));
                      setBalance(null);
                    }}
                    placeholder="NL-0000-0000"
                    className={cn(input, "font-mono tracking-[0.06em]")}
                    style={inputStyle(balance?.ok === false)}
                  />
                  <button type="submit" disabled={!code.trim() || checking} className={cn("h-11 shrink-0 cursor-pointer rounded-xl border-0 px-5 text-[14px] font-semibold disabled:opacity-40", focus)} style={{ background: p.buttonBg, color: p.buttonText, ...ring }}>
                    {checking ? "Checking…" : "Check"}
                  </button>
                </div>
                <p className="m-0 mt-1.5 text-[12px]" style={{ color: p.muted }}>
                  Try NL-4821-7730. The code is in the email and on the back of physical cards.
                </p>
              </div>
              <AnimatePresence mode="popLayout" initial={false}>
                {balance && (
                  <motion.div key={balance.ok ? "ok" : "no"} role="status" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="rounded-xl border p-5" style={{ borderColor: balance.ok ? `color-mix(in srgb, ${p.accent} 40%, transparent)` : `color-mix(in srgb, ${p.error} 40%, transparent)`, background: balance.ok ? `color-mix(in srgb, ${p.accent} 7.1%, transparent)` : `color-mix(in srgb, ${p.error} 6.3%, transparent)` }}>
                    {balance.ok ? (
                      <>
                        <p className="m-0 text-[13px]" style={{ color: p.body }}>
                          Remaining balance
                        </p>
                        <p className="m-0 mt-1 text-[34px] font-semibold tracking-[-0.02em] tabular-nums">
                          {currency}
                          {balance.value!.toFixed(2)}
                        </p>
                        <p className="m-0 mt-1 text-[12.5px]" style={{ color: p.muted }}>
                          Never expires · use it at checkout or in store
                        </p>
                      </>
                    ) : (
                      <p className="m-0 text-[13.5px]" style={{ color: p.error }}>
                        We couldn&apos;t find that code. Check it and try again.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default GiftCardBlock;
