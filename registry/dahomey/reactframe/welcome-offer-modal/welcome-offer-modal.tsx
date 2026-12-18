"use client";

/**
 * Welcome Offer Modal, from ReactFrame (https://reactframe.com).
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

export interface WelcomePerk {
  id: string;
  title: string;
  detail: string;
  code: string;
  icon: "percent" | "truck" | "gift";
}

export interface WelcomeOfferModalProps {
  store?: string;
  perks?: WelcomePerk[];
  image?: string;
  /** Open automatically after this many milliseconds. Set to null to wait for the button. */
  openAfter?: number | null;
  /** Return a Promise to keep the button busy while you subscribe the email. */
  onClaim?: (value: { email: string; perk: string }) => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 65%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", panel: "var(--surface-1)", photo: "var(--foreground)", input: "var(--surface-1)", scrim: "color-mix(in srgb, var(--foreground) 60%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", error: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 65%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", panel: "var(--surface-1)", photo: "var(--surface-2)", input: "var(--background)", scrim: "color-mix(in srgb, var(--foreground) 40%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", error: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const PERKS: WelcomePerk[] = [
  { id: "percent", title: "15% off", detail: "Your first order", code: "HELLO15", icon: "percent" },
  { id: "ship", title: "Free express", detail: "Shipping, any order", code: "HELLOSHIP", icon: "truck" },
  { id: "gift", title: "Free gift", detail: "Notebook, orders $50+", code: "HELLOGIFT", icon: "gift" },
];
const ICON: Record<WelcomePerk["icon"], string> = {
  percent: "M19 5 5 19M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  truck: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-3-6-3-6 0M12 7c2-3 6-3 6 0",
};
const GRID = ["/demo-media/produits/headphones.webp", "/demo-media/produits/watch.webp", "/demo-media/produits/stool.webp", "/demo-media/produits/laptop.webp", "/demo-media/produits/camera.webp", "/demo-media/produits/jar.webp", "/demo-media/produits/headphones.webp", "/demo-media/produits/calabash.webp"];

export function WelcomeOfferModal({ store = "Lagune", perks = PERKS, image = "/demo-media/produits/watch.webp", openAfter = 900, onClaim, theme: themeProp, className }: WelcomeOfferModalProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState<"pick" | "email" | "done">("pick");
  const [perk, setPerk] = React.useState(perks[0]?.id ?? "");
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const focusOnce = React.useCallback((el: HTMLElement | null) => el?.focus({ preventScroll: true }), []);
  const chosen = perks.find((x) => x.id === perk) ?? perks[0];

  React.useEffect(() => {
    if (openAfter === null) return;
    const t = setTimeout(() => setOpen(true), reduce ? 0 : openAfter);
    return () => clearTimeout(t);
  }, [openAfter, reduce]);
  const close = React.useCallback(() => {
    setOpen(false);
    setTimeout(() => triggerRef.current?.focus(), 0);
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

  const claim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email so we can send your code");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await (onClaim ? onClaim({ email, perk }) : new Promise((r) => setTimeout(r, reduce ? 0 : 800)));
      setStep("done");
    } finally {
      setBusy(false);
    }
  };
  const reopen = () => {
    setStep("pick");
    setEmail("");
    setOpen(true);
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.panel } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const slide = reduce ? {} : { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 }, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <section className={cn("@container relative min-h-[620px] w-full overflow-hidden", className)} style={{ background: p.bg, color: p.title }}>
      {/* Store page behind */}
      <div className="mx-auto max-w-6xl px-4 py-8 @[640px]:px-8" aria-hidden={open || undefined}>
        <div className="flex items-center justify-between">
          <span className="text-[17px] font-semibold">{store}</span>
          <button ref={triggerRef} type="button" onClick={reopen} className={cn("h-9 cursor-pointer rounded-full border px-4 text-[12.5px] font-medium", focus)} style={{ borderColor: p.line, background: "transparent", color: p.title, ...ring }}>
            🎁 Welcome offer
          </button>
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

      <AnimatePresence>
        {open && (
          <motion.div key="scrim" className="absolute inset-0 z-20 flex items-start justify-center overflow-y-auto px-3 py-6 " style={{ background: p.scrim }} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${uid}-t`}
              className="relative my-auto grid w-full max-w-[760px] grid-cols-1 overflow-hidden rounded-xl border  @[640px]:grid-cols-[0.9fr_1.1fr]"
              style={{ background: p.panel, borderColor: p.line }}
              initial={reduce ? false : { opacity: 0, y: 30, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 16, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              <div className="relative hidden overflow-hidden @[640px]:block" style={{ background: p.photo }}>
                <motion.img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" initial={reduce ? false : { scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
                <motion.span className="absolute top-5 left-5 rounded-full bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background" initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.35 }}>
                  New here? 👋
                </motion.span>
              </div>
              <div className="relative p-6 @[640px]:p-8">
                <button type="button" ref={focusOnce} onClick={close} aria-label="Close" className={cn("absolute top-4 right-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0", focus)} style={{ background: p.line, color: p.title, ...ring }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
                <div className="flex gap-1.5 pr-12" aria-hidden="true">
                  {["pick", "email", "done"].map((s, i) => (
                    <span key={s} className="h-1 flex-1 overflow-hidden rounded-full" style={{ background: p.line }}>
                      <motion.span className="block h-full rounded-full" style={{ background: p.accent }} initial={false} animate={{ width: ["pick", "email", "done"].indexOf(step) >= i ? "100%" : "0%" }} transition={{ duration: reduce ? 0 : 0.4 }} />
                    </span>
                  ))}
                </div>

                <AnimatePresence mode="popLayout" initial={false}>
                  {step === "pick" && (
                    <motion.div key="pick" {...slide} className="mt-6">
                      <h2 id={`${uid}-t`} className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.02em]">
                        Welcome to {store}. Pick your gift.
                      </h2>
                      <p className="m-0 mt-2 text-[14px]" style={{ color: p.body }}>
                        Choose one welcome perk for your first order.
                      </p>
                      <div role="radiogroup" aria-label="Welcome perk" className="mt-5 grid grid-cols-3 gap-2">
                        {perks.map((x, i) => {
                          const on = perk === x.id;
                          return (
                            <motion.button
                              key={x.id}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              onClick={() => setPerk(x.id)}
                              initial={reduce ? false : { opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: reduce ? 0 : 0.1 + i * 0.07 }}
                              className={cn("relative flex cursor-pointer flex-col items-start rounded-xl border-2 p-3 text-left", focus)}
                              style={{ borderColor: on ? p.accent : p.line, background: on ? `color-mix(in srgb, ${p.accent} 7.1%, transparent)` : "transparent", color: p.title, ...ring }}
                            >
                              <motion.span className="grid h-9 w-9 place-items-center rounded-xl" animate={{ backgroundColor: on ? p.accent : p.line, color: on ? "var(--foreground)" : p.title, rotate: on && !reduce ? [0, -10, 10, 0] : 0 }} transition={{ duration: 0.4 }}>
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d={ICON[x.icon]} />
                                </svg>
                              </motion.span>
                              <span className="mt-3 text-[14.5px] leading-tight font-semibold">{x.title}</span>
                              <span className="mt-0.5 text-[11.5px] leading-snug" style={{ color: p.muted }}>
                                {x.detail}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                      <button type="button" onClick={() => setStep("email")} className={cn("mt-6 flex h-12 w-full cursor-pointer items-center justify-center rounded-full border-0 text-[15px] font-semibold", focus)} style={{ background: p.buttonBg, color: p.buttonText, ...ring }}>
                        Claim {chosen.title.toLowerCase()} →
                      </button>
                      <button type="button" onClick={close} className={cn("mt-2 h-10 w-full cursor-pointer rounded-full border-0 bg-transparent text-[13px]", focus)} style={{ color: p.muted, ...ring }}>
                        No thanks, I&apos;ll pay full price
                      </button>
                    </motion.div>
                  )}
                  {step === "email" && (
                    <motion.form key="email" {...slide} onSubmit={claim} noValidate className="mt-6">
                      <h2 id={`${uid}-t`} className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.02em]">
                        Where should we send it?
                      </h2>
                      <p className="m-0 mt-2 text-[14px]" style={{ color: p.body }}>
                        Your {chosen.title.toLowerCase()} code lands in your inbox, plus early access to drops. Unsubscribe anytime.
                      </p>
                      <label htmlFor={`${uid}-email`} className="mt-5 block text-[12.5px] font-medium" style={{ color: p.body }}>
                        Email
                      </label>
                      <input id={`${uid}-email`} ref={focusOnce} type="email" autoComplete="email" value={email} onChange={(e) => {
                          setEmail(e.target.value);
                          setError(null);
                        }} placeholder="you@example.com" aria-invalid={!!error || undefined} aria-describedby={error ? `${uid}-err` : undefined} className="mt-1.5 h-12 w-full rounded-xl border px-4 text-[15px] outline-none focus-visible:ring-2" style={{ background: p.input, borderColor: error ? p.error : p.line, color: p.title, ...ring }} />
                      {error && (
                        <p id={`${uid}-err`} role="alert" className="m-0 mt-1.5 text-[12.5px]" style={{ color: p.error }}>
                          {error}
                        </p>
                      )}
                      <button type="submit" disabled={busy} className={cn("mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 text-[15px] font-semibold disabled:opacity-80", focus)} style={{ background: p.buttonBg, color: p.buttonText, ...ring }}>
                        {busy ? <motion.span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-label="Sending" /> : "Send my code"}
                      </button>
                      <button type="button" onClick={() => setStep("pick")} className={cn("mt-2 h-10 w-full cursor-pointer rounded-full border-0 bg-transparent text-[13px]", focus)} style={{ color: p.muted, ...ring }}>
                        ← Choose a different gift
                      </button>
                    </motion.form>
                  )}
                  {step === "done" && (
                    <motion.div key="done" {...slide} className="mt-6" role="status">
                      <h2 id={`${uid}-t`} className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.02em]">
                        It&apos;s yours 🎉
                      </h2>
                      <p className="m-0 mt-2 text-[14px]" style={{ color: p.body }}>
                        We sent it to {email}. You can also use it right now:
                      </p>
                      <motion.button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(chosen.code).catch(() => {});
                          setCopied(true);
                        }}
                        className={cn("relative mt-5 flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-xl border-2 border-dashed px-5 py-4", focus)}
                        style={{ borderColor: p.accent, background: `color-mix(in srgb, ${p.accent} 7.1%, transparent)`, color: p.title, ...ring }}
                        initial={reduce ? false : { scale: 0.9, rotate: -2 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 14 }}
                        aria-label={`Copy code ${chosen.code}`}
                      >
                        <span className="text-left">
                          <span className="block text-[11.5px] font-medium tracking-[0.08em] uppercase" style={{ color: p.muted }}>
                            {chosen.title}
                          </span>
                          <span className="mt-1 block font-mono text-[24px] font-semibold tracking-[0.12em]">{chosen.code}</span>
                        </span>
                        <span className="text-[12.5px] font-medium" style={{ color: copied ? p.accent : p.body }}>
                          {copied ? "✓ Copied" : "Copy"}
                        </span>
                      </motion.button>
                      <button type="button" onClick={close} className={cn("mt-5 flex h-12 w-full cursor-pointer items-center justify-center rounded-full border-0 text-[15px] font-semibold", focus)} style={{ background: p.buttonBg, color: p.buttonText, ...ring }}>
                        Start shopping
                      </button>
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

export default WelcomeOfferModal;
