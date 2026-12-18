"use client";

/**
 * Express Checkout Buttons, from ReactFrame (https://reactframe.com).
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

export type ExpressMethod = "wallet" | "card" | "later" | "bank";
export interface ExpressLine {
  name: string;
  price: number;
  qty: number;
  image: string;
}

export interface ExpressCheckoutButtonsProps {
  title?: string;
  /** Which express options to offer, in order. */
  methods?: ExpressMethod[];
  lines?: ExpressLine[];
  /** Shipping options shown in the payment sheet. */
  shipping?: { id: string; label: string; eta: string; price: number }[];
  currency?: string;
  /** Called after the shopper confirms; resolve to finish, reject to show an error. */
  onPay?: (method: ExpressMethod, total: number) => Promise<void> | void;
  onEmail?: (email: string) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    card: "var(--surface-1)",
    sheet: "var(--surface-2)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    tile: "var(--foreground)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    scrim: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    field: "var(--surface-1)",
  },
  light: {
    bg: "var(--surface-1)",
    card: "var(--background)",
    sheet: "var(--surface-1)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    scrim: "color-mix(in srgb, var(--foreground) 30%, transparent)",
    field: "var(--surface-1)",
  },
};

const LINES: ExpressLine[] = [
  { name: "Wireless Headphones", price: 129, qty: 1, image: "/demo-media/produits/headphones.webp" },
  { name: "Clay Jar", price: 39, qty: 2, image: "/demo-media/produits/jar.webp" },
];
const SHIPPING = [
  { id: "std", label: "Standard", eta: "Arrives Thu, Nov 12", price: 0 },
  { id: "exp", label: "Express", eta: "Arrives tomorrow", price: 12 },
];
const BANKS = ["North Bank", "Harbor Credit Union", "Pine Savings", "Meridian"];

// Neutral icons; swap in real wallet marks where your payment provider's brand rules allow it.
function MethodIcon({ m }: { m: ExpressMethod }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (m === "wallet")
    return (
      <svg {...common}>
        <rect x="6" y="2.5" width="12" height="19" rx="3" />
        <path d="M10.5 18.5h3" />
      </svg>
    );
  if (m === "card")
    return (
      <svg {...common}>
        <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
        <path d="M2.5 10h19M6.5 15h3" />
      </svg>
    );
  if (m === "later")
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />
    </svg>
  );
}
const LABELS: Record<ExpressMethod, string> = { wallet: "Wallet", card: "Saved card", later: "Pay in 4", bank: "Bank" };

const money = (n: number, c: string) => `${c}${n.toFixed(2)}`;

export function ExpressCheckoutButtons({ title = "Express checkout", methods = ["wallet", "card", "later", "bank"], lines = LINES, shipping = SHIPPING, currency = "$", onPay, onEmail, theme: themeProp, className }: ExpressCheckoutButtonsProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [method, setMethod] = React.useState<ExpressMethod | null>(null);
  const [ship, setShip] = React.useState(shipping[0]?.id ?? "");
  const [bank, setBank] = React.useState<string | null>(null);
  const [state, setState] = React.useState<"review" | "busy" | "done" | "error">("review");
  const [email, setEmail] = React.useState("");
  const [emailSent, setEmailSent] = React.useState(false);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const openerRef = React.useRef<HTMLButtonElement | null>(null);

  const subtotal = lines.reduce((t, l) => t + l.price * l.qty, 0);
  const shipCost = shipping.find((s) => s.id === ship)?.price ?? 0;
  const total = subtotal + shipCost;
  const quarter = Math.round((total / 4) * 100) / 100;

  const close = React.useCallback(() => {
    setMethod(null);
    setTimeout(() => openerRef.current?.focus(), 0);
  }, []);
  React.useEffect(() => {
    if (!method) return;
    const t = setTimeout(() => sheetRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 40);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && state !== "busy" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [method, state, close]);

  const start = (m: ExpressMethod, el: HTMLButtonElement) => {
    openerRef.current = el;
    setMethod(m);
    setState("review");
    setBank(null);
  };
  const confirm = async () => {
    if (!method) return;
    setState("busy");
    try {
      await Promise.all([onPay?.(method, total), new Promise((r) => setTimeout(r, 1300))]);
      setState("done");
    } catch {
      setState("error");
    }
  };
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const ready = method !== "bank" || !!bank;

  return (
    <section
      aria-labelledby={`${uid}-h`}
      className={cn("relative flex min-h-[640px] w-full items-center justify-center overflow-hidden px-4 py-12 sm:px-8", className)}
      style={{ background: p.bg, color: p.title, "--tw-ring-color": p.ring, "--tw-ring-offset-color": p.card } as React.CSSProperties}
    >
      <div className="w-full max-w-md rounded-xl border p-6 sm:p-7" style={{ background: p.card, borderColor: p.line }} inert={method ? true : undefined}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 id={`${uid}-h`} className="m-0 text-[20px] font-semibold tracking-[-0.01em]">
            {title}
          </h2>
          <span className="text-[14px] tabular-nums" style={{ color: p.body }}>
            {money(subtotal, currency)}
          </span>
        </div>
        <ul className="m-0 mt-4 flex list-none -space-x-2 p-0" aria-label={`${lines.reduce((t, l) => t + l.qty, 0)} items`}>
          {lines.map((l) => (
            <li key={l.name} className="relative h-12 w-12 overflow-hidden rounded-xl border-2" style={{ background: p.tile, borderColor: p.card }} title={l.name}>
              {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
              <img src={l.image} alt={l.name} width={96} height={96} className="h-full w-full object-contain p-1" />
              {l.qty > 1 && (
                <span className="absolute right-0.5 bottom-0.5 rounded-full px-1 text-[9.5px] font-bold" style={{ background: p.buttonBg, color: p.buttonText }}>
                  ×{l.qty}
                </span>
              )}
            </li>
          ))}
        </ul>

        <div className={cn("mt-5 grid gap-2", methods.length >= 4 ? "grid-cols-2" : methods.length === 3 ? "grid-cols-3" : "grid-cols-1")}>
          {methods.map((m, i) => (
            <button
              key={m}
              type="button"
              onClick={(e) => start(m, e.currentTarget)}
              aria-label={`Pay ${money(total, currency)} with ${LABELS[m]}`}
              className={cn("flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border text-[14.5px] font-semibold transition-transform active:scale-[0.98]", focus)}
              style={i === 0 ? { background: p.buttonBg, color: p.buttonText, borderColor: p.buttonBg } : { background: "transparent", color: p.title, borderColor: p.line }}
            >
              <MethodIcon m={m} />
              {LABELS[m]}
            </button>
          ))}
        </div>
        <p className="m-0 mt-2.5 text-center text-[12px]" style={{ color: p.muted }}>
          Address and payment come from your account. Review before you pay.
        </p>

        <div className="my-6 flex items-center gap-3 text-[12px] tracking-[0.08em] uppercase" style={{ color: p.muted }}>
          <span className="h-px flex-1" style={{ background: p.line }} />
          or
          <span className="h-px flex-1" style={{ background: p.line }} />
        </div>

        {emailSent ? (
          <p className="m-0 rounded-xl px-4 py-3 text-[13.5px]" style={{ background: p.ghost, color: p.body }} role="status">
            Continuing as <span style={{ color: p.title }}>{email.trim()}</span>…
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) return;
              setEmailSent(true);
              onEmail?.(email.trim());
            }}
            className="flex gap-2"
          >
            <label htmlFor={`${uid}-em`} className="sr-only">
              Email
            </label>
            <input
              id={`${uid}-em`}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Continue with email"
              className={cn("h-12 min-w-0 flex-1 rounded-xl border px-4 text-[16px] sm:text-[14px]", focus)}
              style={{ background: p.field, borderColor: p.line, color: p.title }}
            />
            <button type="submit" aria-label="Continue with email" className={cn("h-12 w-12 shrink-0 cursor-pointer rounded-xl border-0 text-[18px]", focus)} style={{ background: p.ghost, color: p.title }}>
              →
            </button>
          </form>
        )}
      </div>

      {/* Payment sheet */}
      <AnimatePresence>
        {method && (
          <motion.div
            className="absolute inset-0 z-20 flex items-end justify-center sm:items-center"
            style={{ background: p.scrim }}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            onMouseDown={(e) => e.target === e.currentTarget && state !== "busy" && close()}
          >
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${uid}-st`}
              initial={reduce ? false : { y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? undefined : { y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="w-full max-w-md rounded-t-xl border p-5 sm:rounded-xl"
              style={{ background: p.sheet, borderColor: p.line }}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 id={`${uid}-st`} className="m-0 flex items-center gap-2 text-[16px] font-semibold">
                  <MethodIcon m={method} />
                  {LABELS[method]}
                </h3>
                <button
                  type="button"
                  data-autofocus
                  onClick={close}
                  disabled={state === "busy"}
                  aria-label="Cancel"
                  className={cn("h-8 cursor-pointer rounded-full border-0 px-3 text-[13px] disabled:opacity-40", focus)}
                  style={{ background: p.ghost, color: p.title }}
                >
                  {state === "done" ? "Close" : "Cancel"}
                </button>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {state === "done" ? (
                  <motion.div key="done" initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-8 text-center" role="status">
                    <motion.span
                      initial={reduce ? false : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 320, damping: 16 }}
                      className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-[24px]"
                      style={{ background: p.accent, color: p.accentText }}
                    >
                      ✓
                    </motion.span>
                    <p className="m-0 mt-4 text-[18px] font-semibold">Paid {money(method === "later" ? quarter : total, currency)}</p>
                    <p className="m-0 mt-1 text-[13.5px]" style={{ color: p.body }}>
                      {method === "later" ? `Then 3 more payments of ${money(quarter, currency)}, every two weeks.` : `Order NL-20418 is confirmed. ${shipping.find((s) => s.id === ship)?.eta}.`}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div key="review" initial={false} exit={reduce ? undefined : { opacity: 0 }} className="mt-4 flex flex-col gap-3">
                    {/* Method-specific part */}
                    {method === "wallet" && <Row label="Card" value="Card ···· 4242" p={p} />}
                    {method === "card" && <Row label="Card" value="Card ···· 4444 · exp 04/28" p={p} />}
                    {method === "later" && (
                      <div className="rounded-xl p-3" style={{ background: p.ghost }}>
                        <p className="m-0 text-[12.5px]" style={{ color: p.body }}>
                          4 interest-free payments
                        </p>
                        <ol className="m-0 mt-2 grid list-none grid-cols-4 gap-1.5 p-0">
                          {["Today", "Nov 19", "Dec 3", "Dec 17"].map((d, i) => (
                            <li key={d} className="rounded-lg px-1 py-2 text-center" style={{ background: i === 0 ? p.buttonBg : "transparent", color: i === 0 ? p.buttonText : p.title }}>
                              <span className="block text-[13px] font-semibold tabular-nums">{money(quarter, currency)}</span>
                              <span className="text-[11px] opacity-70">{d}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                    {method === "bank" && (
                      <div role="radiogroup" aria-label="Your bank" className="grid grid-cols-2 gap-1.5">
                        {BANKS.map((b) => (
                          <button
                            key={b}
                            type="button"
                            role="radio"
                            aria-checked={bank === b}
                            onClick={() => setBank(b)}
                            className={cn("h-11 cursor-pointer rounded-xl border px-3 text-left text-[13px]", focus)}
                            style={bank === b ? { background: p.buttonBg, color: p.buttonText, borderColor: p.buttonBg } : { background: "transparent", color: p.title, borderColor: p.line }}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    )}
                    <Row label="Ship to" value="Fatou Hounsa, 418 Alder St, Portland OR" p={p} />
                    <div role="radiogroup" aria-label="Shipping" className="flex gap-1.5">
                      {shipping.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          role="radio"
                          aria-checked={ship === s.id}
                          onClick={() => setShip(s.id)}
                          className={cn("flex-1 cursor-pointer rounded-xl border p-2.5 text-left", focus)}
                          style={{ background: ship === s.id ? p.ghost : "transparent", borderColor: ship === s.id ? p.title : p.line, color: p.title }}
                        >
                          <span className="flex justify-between text-[13px] font-semibold">
                            {s.label}
                            <span className="tabular-nums">{s.price ? money(s.price, currency) : "Free"}</span>
                          </span>
                          <span className="block text-[11.5px]" style={{ color: p.muted }}>
                            {s.eta}
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className="flex items-baseline justify-between border-t pt-3" style={{ borderColor: p.line }}>
                      <span className="text-[14px]" style={{ color: p.body }}>
                        {method === "later" ? "Due today" : "Total"}
                      </span>
                      <span className="text-[22px] font-semibold tabular-nums" aria-live="polite">
                        {money(method === "later" ? quarter : total, currency)}
                      </span>
                    </div>
                    {state === "error" && (
                      <p className="m-0 text-[12.5px]" style={{ color: "var(--destructive)" }} role="alert">
                        That didn’t go through. Try again or pick another option.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={confirm}
                      disabled={state === "busy" || !ready}
                      className={cn("flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 text-[15px] font-semibold disabled:cursor-not-allowed disabled:opacity-50", focus)}
                      style={{ background: p.buttonBg, color: p.buttonText }}
                    >
                      {state === "busy" ? (
                        <>
                          <motion.span
                            aria-hidden="true"
                            className="h-4 w-4 rounded-full border-2"
                            style={{ borderColor: `color-mix(in srgb, ${p.buttonText} 20%, transparent)`, borderTopColor: p.buttonText }}
                            animate={reduce ? undefined : { rotate: 360 }}
                            transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                          />
                          Confirming…
                        </>
                      ) : method === "bank" ? (
                        bank ? (
                          `Continue to ${bank}`
                        ) : (
                          "Choose your bank"
                        )
                      ) : method === "later" ? (
                        "Agree and pay first instalment"
                      ) : (
                        `Pay ${money(total, currency)}`
                      )}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Row({ label, value, p }: { label: string; value: string; p: (typeof PALETTES)["dark"] }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[13px]" style={{ background: p.ghost }}>
      <span className="shrink-0 whitespace-nowrap" style={{ color: p.muted }}>
        {label}
      </span>
      <span className="min-w-0 truncate text-right">{value}</span>
    </div>
  );
}
