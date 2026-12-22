"use client";

/*
 * What the sign-in screens share: their French and English copy, the checks they run before
 * calling your handlers, the countdown before a code can be sent again, the link to a particle
 * field beside them (so typing and sending reach it) and two small pieces of layout.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export type AuthLocale = "fr" | "en";

/**
 * What a handler answers: nothing (or `{ ok: true }`) when it worked, `{ error }` with a
 * message the person can act on when it did not. A thrown Error shows its message too.
 */
export type AuthResult = void | { ok: true } | { error: string };

/** Runs a handler and returns the message to show, or null when it worked. */
export async function runAuth(handler: (() => Promise<AuthResult> | AuthResult) | undefined, fallback: string): Promise<string | null> {
  if (!handler) return null;
  try {
    const result = await handler();
    if (result && "error" in result) return result.error || fallback;
    return null;
  } catch (e) {
    return e instanceof Error && e.message ? e.message : fallback;
  }
}

/* ---------- checks ---------- */

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** A plausible address: something@domain.tld, no spaces. The server has the last word. */
export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

export type PasswordRules = { length: boolean; cases: boolean; digit: boolean; symbol: boolean };

/** Which of the four rules a password meets: 8 characters, both cases, a digit, a symbol. */
export function passwordRules(value: string, minLength = 8): PasswordRules {
  return {
    length: value.length >= minLength,
    cases: /[a-zà-ÿ]/.test(value) && /[A-ZÀ-Þ]/.test(value),
    digit: /\d/.test(value),
    symbol: /[^\p{L}\p{N}\s]/u.test(value),
  };
}

/**
 * A strength score from 0 to 4: 0 below the minimum length, then one point per rule met
 * beyond length, and a point for 14 characters or more; very repetitive passwords lose one.
 */
export function passwordScore(value: string, minLength = 8): 0 | 1 | 2 | 3 | 4 {
  const r = passwordRules(value, minLength);
  if (!r.length) return 0;
  let score = 1 + Number(r.cases) + Number(r.digit) + Number(r.symbol) + Number(value.length >= 14);
  if (new Set(value.toLowerCase()).size < Math.max(4, value.length / 3)) score -= 1;
  return Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;
}

/** True when a new password is acceptable: long enough and at least three rules out of four. */
export function isStrongEnough(value: string, minLength = 8): boolean {
  const r = passwordRules(value, minLength);
  return r.length && Number(r.cases) + Number(r.digit) + Number(r.symbol) >= 2;
}

/** A workspace address from a name: lower case, no accents, words joined by dashes. */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/** 0:24, 1:05. */
export function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/* ---------- copy ---------- */

export const AUTH_COPY = {
  fr: {
    email: "Adresse e-mail",
    emailPlaceholder: "vous@exemple.com",
    password: "Mot de passe",
    newPassword: "Nouveau mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
    strength: "Robustesse",
    strengthLabels: ["Trop court", "Faible", "Moyen", "Bon", "Fort"],
    rules: { length: (n: number) => `${n} caractères au moins`, cases: "Une majuscule et une minuscule", digit: "Un chiffre", symbol: "Un symbole" },
    rulesTitle: "Le mot de passe contient :",
    or: "ou",
    continueWith: (p: string) => `Continuer avec ${p}`,
    soon: "Bientôt disponible",
    loading: "Envoi en cours",
    back: "Retour",
    resend: "Renvoyer",
    resendIn: (t: string) => `Renvoyer dans ${t}`,
    errors: {
      emailRequired: "Indiquez votre adresse e-mail.",
      emailInvalid: "Cette adresse e-mail n'est pas valide.",
      passwordRequired: "Indiquez votre mot de passe.",
      passwordWeak: "Choisissez un mot de passe plus robuste.",
      passwordMismatch: "Les deux mots de passe ne sont pas identiques.",
      nameRequired: "Indiquez votre nom.",
      orgRequired: "Indiquez le nom de l'organisation.",
      slugInvalid: "Lettres minuscules, chiffres et tirets seulement (3 caractères au moins).",
      termsRequired: "Acceptez les conditions pour continuer.",
      codeIncomplete: (n: number) => `Saisissez les ${n} caractères du code.`,
      generic: "Une erreur est survenue. Réessayez dans un instant.",
    },
  },
  en: {
    email: "Email address",
    emailPlaceholder: "you@example.com",
    password: "Password",
    newPassword: "New password",
    confirmPassword: "Confirm password",
    show: "Show password",
    hide: "Hide password",
    strength: "Strength",
    strengthLabels: ["Too short", "Weak", "Fair", "Good", "Strong"],
    rules: { length: (n: number) => `At least ${n} characters`, cases: "Upper and lower case", digit: "A digit", symbol: "A symbol" },
    rulesTitle: "The password contains:",
    or: "or",
    continueWith: (p: string) => `Continue with ${p}`,
    soon: "Coming soon",
    loading: "Sending",
    back: "Back",
    resend: "Send again",
    resendIn: (t: string) => `Send again in ${t}`,
    errors: {
      emailRequired: "Enter your email address.",
      emailInvalid: "This email address is not valid.",
      passwordRequired: "Enter your password.",
      passwordWeak: "Choose a stronger password.",
      passwordMismatch: "The two passwords do not match.",
      nameRequired: "Enter your name.",
      orgRequired: "Enter the organisation's name.",
      slugInvalid: "Lower-case letters, digits and dashes only (at least 3 characters).",
      termsRequired: "Accept the terms to continue.",
      codeIncomplete: (n: number) => `Enter the ${n} characters of the code.`,
      generic: "Something went wrong. Try again in a moment.",
    },
  },
} as const;

export function authCopy(locale: AuthLocale = "fr") {
  return AUTH_COPY[locale === "en" ? "en" : "fr"];
}

/** The email check every screen runs: the message to show, or null. */
export function emailError(value: string, locale: AuthLocale = "fr"): string | null {
  const t = authCopy(locale).errors;
  if (!value.trim()) return t.emailRequired;
  return isEmail(value) ? null : t.emailInvalid;
}

/* ---------- countdown ---------- */

/** Seconds left before something may happen again, and a way to start over. */
export function useCountdown(initial = 0): [number, (seconds: number) => void] {
  const [left, setLeft] = React.useState(initial);
  React.useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return [left, setLeft];
}

/* ---------- link to the particle field ---------- */

export type AuthPulse = {
  /** A form was sent: the field pulses. */
  pulse: () => void;
  /** A new step: with islands, the dots travel to another archipelago (the same step, the same islands). */
  travel: (step: number) => void;
  /** A screen asks for its own scene, or gives the layout's back (null). */
  scene: (scene: AuthSceneValue | null) => void;
};

/** A scene for the layout's field: a scene-* module ({ src, aspect, text… }) or an image address. */
export type AuthSceneValue = string | { readonly src: string };

export const AuthPulseContext = React.createContext<AuthPulse | null>(null);

/** The pulse of the AuthLayout around a screen; does nothing outside one. */
export function useAuthPulse(): AuthPulse {
  return React.useContext(AuthPulseContext) ?? NO_PULSE;
}
const NO_PULSE: AuthPulse = { pulse: () => {}, travel: () => {}, scene: () => {} };

/**
 * Shows a scene in the AuthLayout around a screen while the screen is there, and gives the
 * layout's own scene back when it leaves. Nothing happens with null or outside a layout.
 */
export function useAuthScene(value: AuthSceneValue | null | undefined): void {
  const { scene } = useAuthPulse();
  React.useEffect(() => {
    if (!value) return;
    scene(value);
    return () => scene(null);
  }, [scene, value]);
}

/* ---------- heading level ---------- */

/** The level of the screens' titles: h1 on a page of their own, h2 when they sit in a page that has its title. */
export const AuthHeadingContext = React.createContext<"h1" | "h2">("h1");
export function useAuthHeading(): "h1" | "h2" {
  return React.useContext(AuthHeadingContext);
}

/** A screen's title at the level the layout asks for (h1 by default). */
export function AuthTitle({ as, className, children, ref, tabIndex }: { as?: "h1" | "h2"; className?: string; children: React.ReactNode; ref?: React.Ref<HTMLHeadingElement>; tabIndex?: number }) {
  const level = useAuthHeading();
  return React.createElement(as ?? level, { ref, tabIndex, className: cn("text-[26px] leading-tight font-semibold tracking-[-0.03em] text-balance text-foreground outline-none", className) }, children);
}

/* ---------- shared layout pieces ---------- */

/** The title block of a screen: a small line above, the title, a sentence. */
export function AuthHeader({
  eyebrow,
  title,
  description,
  as,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn("grid gap-2", className)}>
      {eyebrow && <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{eyebrow}</p>}
      <AuthTitle as={as}>{title}</AuthTitle>
      {description && <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>}
    </div>
  );
}

/** A thin rule with a word in the middle (« ou »). */
export function AuthDivider({ label, className }: { label: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)} role="separator" aria-label={typeof label === "string" ? label : undefined}>
      <span className="h-px flex-1 bg-border" />
      <span aria-hidden="true" className="text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

/** The message under a field, tied to it with aria-describedby. */
export function FieldMessage({ id, children, tone = "error" }: { id: string; children?: React.ReactNode; tone?: "error" | "hint" }) {
  if (!children) return null;
  return (
    <p id={id} className={cn("text-[13px] leading-snug", tone === "error" ? "text-[color-mix(in_srgb,var(--destructive)_80%,var(--foreground))]" : "text-muted-foreground")}>
      {children}
    </p>
  );
}

/** A link styled as text, or a button when there is no href. */
export function AuthLink({ href, onClick, children, className }: { href?: string; onClick?: () => void; children: React.ReactNode; className?: string }) {
  const cls = cn(
    "rounded-sm text-[13px] font-medium text-foreground underline decoration-[color-mix(in_srgb,var(--foreground)_30%,transparent)] underline-offset-4 transition-colors hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    className,
  );
  if (href)
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  return (
    <button type="button" onClick={onClick} className={cn(cls, "cursor-pointer")}>
      {children}
    </button>
  );
}

/** Two initials from a name, for an organisation without a logo. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : (words[0]?.[1] ?? ""))).toUpperCase();
}

/** The organisation's logo, or its initials on a quiet tile. */
export function OrgMark({ name, logo, className }: { name: string; logo?: string; className?: string }) {
  return (
    <span className={cn("grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-[15px] font-semibold text-foreground", className)} aria-hidden="true">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- a registry file cannot assume next/image
        <img src={logo} alt="" className="size-full object-contain p-1.5" />
      ) : (
        initials(name)
      )}
    </span>
  );
}

/* ---------- icons (1.6 px strokes in the current colour) ---------- */

type IconProps = React.SVGProps<SVGSVGElement>;
function Svg({ children, className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={cn("size-4 shrink-0", className)} {...props}>
      {children}
    </svg>
  );
}

export const AuthIcon = {
  Eye: (p: IconProps) => (
    <Svg {...p}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.75" />
    </Svg>
  ),
  EyeOff: (p: IconProps) => (
    <Svg {...p}>
      <path d="M9.9 5.8A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.4M6.3 7.3C3.9 8.9 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1.1" />
      <path d="M10 10.1a2.75 2.75 0 0 0 3.9 3.9" />
      <path d="m3.5 3.5 17 17" />
    </Svg>
  ),
  Alert: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.25" />
      <path d="M12 16.25h.01" strokeWidth={2.2} />
    </Svg>
  ),
  ArrowLeft: (p: IconProps) => (
    <Svg {...p}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </Svg>
  ),
  ArrowRight: (p: IconProps) => (
    <Svg {...p}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Svg>
  ),
  Mail: (p: IconProps) => (
    <Svg {...p}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m3.5 7.5 8.5 6 8.5-6" />
    </Svg>
  ),
  Plus: (p: IconProps) => (
    <Svg {...p}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  ),
  Lock: (p: IconProps) => (
    <Svg {...p}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </Svg>
  ),
};
