/*
 * A payment card, previewed live as its details are typed, and the form that fills it. The
 * network is read from the first digits, the number is grouped as the card prints it, the
 * card turns to its back while the security code has focus (American Express keeps it on the
 * front). The face is graphite until the network is known, then takes a flat tone of
 * --primary. The form checks the number (length and Luhn), the expiry (a real month, not past)
 * and the code length, says what is wrong next to the field, and uses the browser's card
 * autofill. Nothing is stored or sent: the details go to your onSubmit.
 *
 * Behaviour after react-credit-cards (MIT, Amaro): issuer detection, focus-driven flip,
 * placeholder dots. Rewritten as function components on Dahomey tokens.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  cvcLength,
  detectIssuer,
  expiryState,
  formatExpiryInput,
  formatMoney,
  groupCardNumber,
  isCardNumberValid,
  issuerLabel,
  maskCardNumber,
  type CardIssuer,
  type WorkLocale,
} from "@/components/dahomey/work/work-core";
import { FIELD, Icon, PRIMARY, Rosette, useReducedMotion } from "@/components/dahomey/work/work-ui";

export type CardField = "number" | "name" | "expiry" | "cvc";

export type PaymentCardProps = {
  number: string;
  name: string;
  /** « MM / YY » or « MMYY ». */
  expiry: string;
  cvc: string;
  /** The field being edited: « cvc » turns the card over. */
  focused?: CardField | null;
  placeholderName?: string;
  locale?: WorkLocale;
  className?: string;
};

const INK = "#f5f6f0";
const GRAPHITE = "#25271f";

/** The card itself, drawn from the details it is given. Decorative for assistive tech: the form says it all. */
export function PaymentCard({ number, name, expiry, cvc, focused, placeholderName, locale = "fr", className }: PaymentCardProps) {
  const issuer = detectIssuer(number);
  const reduced = useReducedMotion();
  const flipped = focused === "cvc" && issuer !== "amex";
  const expiryDigits = expiry.replace(/\D/g, "").slice(0, 4);
  const shownExpiry = `${expiryDigits.slice(0, 2).padEnd(2, "•")}/${expiryDigits.slice(2).padEnd(2, "•")}`;
  const code = cvc.replace(/\D/g, "").slice(0, cvcLength(issuer)).padEnd(cvcLength(issuer), "•");
  const lit = (f: CardField) => (focused === f ? "opacity-100" : "opacity-80");
  const t = locale === "fr" ? { holder: "Titulaire", expires: "Expire", name: placeholderName ?? "NOM PRÉNOM", card: "Carte" } : { holder: "Card holder", expires: "Expires", name: placeholderName ?? "FULL NAME", card: "Card" };

  const face = "absolute inset-0 overflow-hidden rounded-xl p-[6.5%] [backface-visibility:hidden]";
  const tint = (
    <span
      aria-hidden="true"
      className={cn("absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none", issuer === "unknown" ? "opacity-0" : "opacity-100")}
      style={{ background: "color-mix(in oklab, var(--primary) 58%, #0d0e0b)" }}
    />
  );
  const mark = (
    <span className="relative font-mono text-[11px] font-semibold tracking-[0.16em] uppercase" style={{ color: INK }}>
      {issuer === "unknown" ? t.card : issuerLabel(issuer)}
    </span>
  );

  return (
    <div aria-hidden="true" data-issuer={issuer} className={cn("@container aspect-[1.586] w-full max-w-[340px] [perspective:1100px]", className)}>
      <div
        className={cn("relative size-full [transform-style:preserve-3d]", !reduced && "transition-transform duration-[600ms] ease-[cubic-bezier(.3,.7,.2,1)]")}
        style={{ transform: flipped && !reduced ? "rotateY(180deg)" : undefined }}
      >
        <div className={cn(face, "flex flex-col justify-between shadow-[0_18px_40px_-22px_rgb(0_0_0/0.7)]", reduced && "transition-opacity duration-200", reduced && flipped && "opacity-0")} style={{ background: GRAPHITE, color: INK }}>
          {tint}
          <div className="relative flex items-start justify-between">
            <span className="relative grid aspect-[1.3] w-[14%] grid-cols-3 grid-rows-3 gap-px overflow-hidden rounded-[5px] bg-[#b9bcb2] p-[3px]">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="rounded-[1px] bg-[#a7aaa0]" />
              ))}
            </span>
            <span className="flex items-center gap-2">
              <svg viewBox="0 0 16 16" className="size-4 opacity-70" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round">
                <path d="M5 5.5a4 4 0 0 1 0 5M8 4a6.5 6.5 0 0 1 0 8M11 2.5a9 9 0 0 1 0 11" />
              </svg>
              {mark}
            </span>
          </div>
          <div className="relative grid gap-[5%]">
            <p className={cn("font-mono text-[clamp(14px,5.6cqw,20px)] tracking-[0.1em] whitespace-nowrap tabular-nums transition-opacity", lit("number"))}>{maskCardNumber(number, issuer)}</p>
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[9px] tracking-[0.18em] uppercase opacity-60">{t.holder}</p>
                <p className={cn("truncate font-mono text-[12px] tracking-wider uppercase transition-opacity", lit("name"))}>{name.trim() || t.name}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[9px] tracking-[0.18em] uppercase opacity-60">{t.expires}</p>
                <p className={cn("font-mono text-[12px] tabular-nums transition-opacity", lit("expiry"))}>{shownExpiry}</p>
              </div>
            </div>
          </div>
          {issuer === "amex" && (
            <span className={cn("absolute top-[38%] right-[6.5%] font-mono text-[12px] tabular-nums transition-opacity", lit("cvc"))}>{code}</span>
          )}
        </div>
        <div
          className={cn(face, "flex flex-col justify-between shadow-[0_18px_40px_-22px_rgb(0_0_0/0.7)]", reduced ? cn("transition-opacity duration-200", !flipped && "opacity-0") : "[transform:rotateY(180deg)]")}
          style={{ background: GRAPHITE, color: INK }}
        >
          {tint}
          <span className="relative -mx-[7%] mt-[3%] h-[19%] bg-[#0d0e0b]" />
          <div className="relative flex items-center gap-3">
            <span className="h-8 flex-1 rounded-[4px] bg-[#e6e4dc]" />
            <span className="rounded-[4px] bg-[#f5f6f0] px-2 py-1.5 font-mono text-[12px] text-[#0d0e0b] tabular-nums">{code}</span>
          </div>
          <div className="relative flex justify-end">{mark}</div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- form */

export type CardDetails = { number: string; name: string; expiry: string; cvc: string; issuer: CardIssuer; last4: string };

export type PaymentCardFormLabels = {
  form: string;
  number: string;
  name: string;
  expiry: string;
  expiryPlaceholder: string;
  cvc: string;
  cvcHint: (n: number) => string;
  pay: (amount: string | null) => string;
  paying: string;
  paid: string;
  secure: string;
  errors: { number: string; name: string; expiry: string; expired: string; cvc: (n: number) => string };
};

const FORM_LABELS: Record<WorkLocale, PaymentCardFormLabels> = {
  fr: {
    form: "Paiement par carte",
    number: "Numéro de carte",
    name: "Nom sur la carte",
    expiry: "Expiration",
    expiryPlaceholder: "MM / AA",
    cvc: "Code de sécurité",
    cvcHint: (n) => `${n} chiffres au dos`,
    pay: (a) => (a ? `Payer ${a}` : "Payer"),
    paying: "Paiement…",
    paid: "Paiement accepté",
    secure: "Les données de la carte ne sont pas gardées par ce formulaire.",
    errors: { number: "Ce numéro de carte n'est pas valide.", name: "Indique le nom écrit sur la carte.", expiry: "Date d'expiration incomplète ou invalide.", expired: "Cette carte a expiré.", cvc: (n) => `Le code a ${n} chiffres.` },
  },
  en: {
    form: "Card payment",
    number: "Card number",
    name: "Name on card",
    expiry: "Expiry",
    expiryPlaceholder: "MM / YY",
    cvc: "Security code",
    cvcHint: (n) => `${n} digits on the back`,
    pay: (a) => (a ? `Pay ${a}` : "Pay"),
    paying: "Paying…",
    paid: "Payment accepted",
    secure: "This form does not keep the card details.",
    errors: { number: "This card number is not valid.", name: "Enter the name printed on the card.", expiry: "The expiry date is incomplete or invalid.", expired: "This card has expired.", cvc: (n) => `The code has ${n} digits.` },
  },
};

export type PaymentCardFormProps = {
  /** The amount to charge, in minor units: it goes on the button. */
  amount?: number;
  currency?: string;
  /** Receives the details once they pass every check; may return a promise. */
  onSubmit?: (details: CardDetails) => void | Promise<void>;
  /** Hide the card preview (keep only the fields). */
  preview?: boolean;
  /** For the expiry check (now by default). */
  now?: Date;
  locale?: WorkLocale;
  labels?: Partial<PaymentCardFormLabels>;
  className?: string;
};

export function PaymentCardForm({ amount, currency = "EUR", onSubmit, preview = true, now, locale = "fr", labels: labelsProp, className }: PaymentCardFormProps) {
  const labels = { ...FORM_LABELS[locale], ...labelsProp, errors: { ...FORM_LABELS[locale].errors, ...labelsProp?.errors } };
  const [values, setValues] = React.useState({ number: "", name: "", expiry: "", cvc: "" });
  const [focused, setFocused] = React.useState<CardField | null>(null);
  const [touched, setTouched] = React.useState<Record<CardField, boolean>>({ number: false, name: false, expiry: false, cvc: false });
  const [status, setStatus] = React.useState<"idle" | "paying" | "paid">("idle");
  const id = React.useId();
  const refs = { number: React.useRef<HTMLInputElement>(null), name: React.useRef<HTMLInputElement>(null), expiry: React.useRef<HTMLInputElement>(null), cvc: React.useRef<HTMLInputElement>(null) };

  const issuer = detectIssuer(values.number);
  const codeLength = cvcLength(issuer);
  const expiry = expiryState(values.expiry, now);
  const errors: Record<CardField, string | null> = {
    number: isCardNumberValid(values.number) ? null : labels.errors.number,
    name: values.name.trim().length >= 2 ? null : labels.errors.name,
    expiry: expiry === "valid" ? null : expiry === "expired" ? labels.errors.expired : labels.errors.expiry,
    cvc: values.cvc.length === codeLength ? null : labels.errors.cvc(codeLength),
  };
  const shown = (f: CardField) => (touched[f] ? errors[f] : null);
  const set = (f: CardField, v: string) => {
    setValues((prev) => ({ ...prev, [f]: v }));
    if (status === "paid") setStatus("idle");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ number: true, name: true, expiry: true, cvc: true });
    const first = (["number", "name", "expiry", "cvc"] as const).find((f) => errors[f]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    const digits = values.number.replace(/\D/g, "");
    setStatus("paying");
    try {
      await onSubmit?.({ number: digits, name: values.name.trim(), expiry: values.expiry.replace(/\s/g, ""), cvc: values.cvc, issuer, last4: digits.slice(-4) });
      setStatus("paid");
    } catch {
      setStatus("idle");
    }
  };

  const field = (f: CardField, label: string, input: React.ReactNode, hint?: string) => (
    <div className="grid content-start gap-1.5">
      <label htmlFor={`${id}-${f}`} className="text-[12.5px] font-medium text-foreground">
        {label}
      </label>
      {input}
      {shown(f) ? (
        <p id={`${id}-${f}-error`} className="text-[12px] text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]">
          {shown(f)}
        </p>
      ) : hint ? (
        <p id={`${id}-${f}-hint`} className="text-[12px] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
  const common = (f: CardField) => ({
    id: `${id}-${f}`,
    ref: refs[f],
    "aria-invalid": shown(f) ? true : undefined,
    "aria-describedby": shown(f) ? `${id}-${f}-error` : f === "cvc" ? `${id}-${f}-hint` : undefined,
    onFocus: () => setFocused(f),
    onBlur: () => {
      setFocused(null);
      setTouched((t) => ({ ...t, [f]: true }));
    },
    disabled: status === "paying",
  });
  const price = amount === undefined ? null : formatMoney(amount, currency, { locale });

  return (
    <form noValidate onSubmit={submit} aria-label={labels.form} className={cn("@container", className)}>
      <div className={cn("grid items-start gap-6", preview && "@xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)] @xl:gap-7")}>
        {preview && <PaymentCard {...values} focused={focused} locale={locale} className="mx-auto @xl:mx-0" />}
        <div className="grid gap-3.5">
          {field(
            "number",
            labels.number,
            <div className="relative">
              <input
                {...common("number")}
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 1234 1234 1234"
                value={groupCardNumber(values.number, issuer)}
                onChange={(e) => set("number", e.target.value.replace(/\D/g, ""))}
                className={cn(FIELD, "pr-24 font-mono tabular-nums")}
              />
              {issuer !== "unknown" && (
                <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded-[4px] bg-surface-3 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">
                  {issuerLabel(issuer)}
                </span>
              )}
            </div>,
          )}
          {field("name", labels.name, <input {...common("name")} autoComplete="cc-name" value={values.name} maxLength={60} onChange={(e) => set("name", e.target.value)} className={FIELD} />)}
          <div className="grid grid-cols-2 gap-3">
            {field(
              "expiry",
              labels.expiry,
              <input
                {...common("expiry")}
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder={labels.expiryPlaceholder}
                value={values.expiry}
                onChange={(e) => set("expiry", formatExpiryInput(e.target.value, (e.nativeEvent as InputEvent).inputType?.startsWith("delete")))}
                className={cn(FIELD, "font-mono tabular-nums")}
              />,
            )}
            {field(
              "cvc",
              labels.cvc,
              <input
                {...common("cvc")}
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder={"•".repeat(codeLength)}
                value={values.cvc}
                onChange={(e) => set("cvc", e.target.value.replace(/\D/g, "").slice(0, codeLength))}
                className={cn(FIELD, "font-mono tabular-nums")}
              />,
              labels.cvcHint(codeLength),
            )}
          </div>
          <button type="submit" disabled={status === "paying"} className={cn(PRIMARY, "mt-1 h-10 w-full text-[14px]")}>
            {status === "paying" ? <Icon.spinner /> : <Icon.lock className="size-3.5" />}
            {status === "paying" ? labels.paying : status === "paid" ? labels.paid : labels.pay(price)}
          </button>
          <p role="status" className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            {status === "paid" ? (
              <>
                <Rosette size={14} animate />
                {labels.paid}
              </>
            ) : (
              labels.secure
            )}
          </p>
        </div>
      </div>
    </form>
  );
}
