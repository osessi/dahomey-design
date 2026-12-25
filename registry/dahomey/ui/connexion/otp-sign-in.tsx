"use client";

/*
 * Sign in without a password: an address, then the code sent to it. The code is checked as
 * soon as its last character lands (typed, pasted or filled in by the phone), a wrong code
 * clears the cells and keeps the focus, and a new code can be asked for after a countdown.
 */
import * as React from "react";
import { Button } from "@/components/dahomey/button";
import { Input } from "@/components/dahomey/input";
import { Label } from "@/components/dahomey/label";
import { cn } from "@/lib/utils";
import { AuthHeader, AuthIcon, AuthLink, FieldMessage, authCopy, formatCountdown, isEmail, runAuth, AuthTitle, useAuthPulse, useCountdown, type AuthLocale, type AuthResult } from "./auth-core";
import { CodeInput } from "./code-input";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

/** Every text of the screen. `labels` replaces the ones it names; the others keep the locale's own. */
export type OtpSignInLabels = {
  title: string;
  description: React.ReactNode;
  email: string;
  emailPlaceholder: string;
  send: string;
  codeTitle: string;
  codeDescription: (email: string, length: number) => React.ReactNode;
  code: string;
  verify: string;
  change: string;
  resend: string;
  resendIn: (time: string) => string;
  resent: string;
  spam: string;
  done: string;
  doneText: (email: string) => string;
  password: string;
  failed: string;
  emailRequired: string;
  emailInvalid: string;
  codeIncomplete: (length: number) => string;
  /** When a handler throws without a message. */
  error: string;
};

export type OtpSignInProps = {
  /** Sends a code to the address. */
  onSendCode?: (email: string) => Promise<AuthResult> | AuthResult;
  /** Checks the code; usually signs in and redirects. */
  onVerify?: (email: string, code: string) => Promise<AuthResult> | AuthResult;
  /** Sends the code again (onSendCode when left out). */
  onResend?: (email: string) => Promise<AuthResult> | AuthResult;
  /** Signed in. */
  onSuccess?: (email: string) => void;
  codeLength?: number;
  mode?: "numeric" | "alphanumeric";
  /** Seconds before a new code can be asked for. */
  resendAfter?: number;
  defaultEmail?: string;
  /** « Se connecter avec un mot de passe » */
  passwordHref?: string;
  onPassword?: () => void;
  /** A line above the title (« Espace apprenant »). */
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  locale?: AuthLocale;
  /** Your own wording, text by text. */
  labels?: Partial<OtpSignInLabels>;
  className?: string;
};

const COPY = {
  fr: {
    title: "Connexion par code",
    description: "Indiquez votre adresse : vous recevrez un code de connexion. Aucun mot de passe à retenir.",
    send: "Recevoir un code",
    codeTitle: "Saisissez votre code",
    codeDescription: (email: string, n: number) => <>Un code à {n} caractères vient d&apos;être envoyé à <span className="font-medium text-foreground">{email}</span>.</>,
    code: "Code de connexion",
    verify: "Se connecter",
    change: "Modifier l'adresse",
    resent: "Un nouveau code est parti.",
    spam: "Rien reçu ? Regardez dans les indésirables.",
    done: "Vous êtes connecté",
    doneText: (email: string) => `Connecté en tant que ${email}.`,
    password: "Se connecter avec un mot de passe",
    failed: "Ce code ne fonctionne pas",
  },
  en: {
    title: "Sign in with a code",
    description: "Enter your address: you will receive a sign-in code. No password to remember.",
    send: "Get a code",
    codeTitle: "Enter your code",
    codeDescription: (email: string, n: number) => <>A {n}-character code was just sent to <span className="font-medium text-foreground">{email}</span>.</>,
    code: "Sign-in code",
    verify: "Sign in",
    change: "Change address",
    resent: "A new code is on its way.",
    spam: "Nothing yet? Check your spam folder.",
    done: "You are signed in",
    doneText: (email: string) => `Signed in as ${email}.`,
    password: "Sign in with a password",
    failed: "This code does not work",
  },
};

export function OtpSignIn({
  onSendCode,
  onVerify,
  onResend,
  onSuccess,
  codeLength = 6,
  mode = "numeric",
  resendAfter = 30,
  defaultEmail = "",
  passwordHref,
  onPassword,
  eyebrow,
  title,
  locale = "fr",
  labels,
  className,
}: OtpSignInProps) {
  const t = authCopy(locale);
  const c: OtpSignInLabels = {
    ...COPY[locale === "en" ? "en" : "fr"],
    email: t.email,
    emailPlaceholder: t.emailPlaceholder,
    resend: t.resend,
    resendIn: t.resendIn,
    emailRequired: t.errors.emailRequired,
    emailInvalid: t.errors.emailInvalid,
    codeIncomplete: t.errors.codeIncomplete,
    error: t.errors.generic,
    ...labels,
  };
  const { pulse } = useAuthPulse();
  const id = React.useId();
  const [stage, setStage] = React.useState<"email" | "code" | "done">("email");
  const [email, setEmail] = React.useState(defaultEmail);
  const [emailErr, setEmailErr] = React.useState<string | null>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const [left, restart] = useCountdown(0);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const codeRef = React.useRef<HTMLInputElement>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const err = !email.trim() ? c.emailRequired : isEmail(email) ? null : c.emailInvalid;
    setEmailErr(err);
    if (err) return emailRef.current?.focus();
    pulse();
    setPending(true);
    setError(null);
    const message = await runAuth(onSendCode && (() => onSendCode(email.trim())), c.error);
    setPending(false);
    if (message) return setError(message);
    setCode("");
    setNotice(null);
    restart(resendAfter);
    setStage("code");
  };

  const verify = async (value: string) => {
    if (pending) return;
    if (value.length < codeLength) {
      setError(c.codeIncomplete(codeLength));
      return codeRef.current?.focus();
    }
    pulse();
    setPending(true);
    setError(null);
    const message = await runAuth(onVerify && (() => onVerify(email.trim(), value)), c.error);
    setPending(false);
    if (message) {
      setError(message);
      setCode("");
      // After the re-render that enables the input again.
      requestAnimationFrame(() => codeRef.current?.focus());
      return;
    }
    setStage("done");
    onSuccess?.(email.trim());
  };

  const resend = async () => {
    if (left > 0 || pending) return;
    setError(null);
    const handler = onResend ?? onSendCode;
    const message = await runAuth(handler && (() => handler(email.trim())), c.error);
    if (message) return setError(message);
    setCode("");
    setNotice(c.resent);
    restart(resendAfter);
    codeRef.current?.focus();
  };

  React.useEffect(() => {
    if (stage === "done") headingRef.current?.focus();
  }, [stage]);

  if (stage === "done")
    return (
      <div className={cn("grid gap-2", className)} data-slot="otp-sign-in" data-stage="done" role="status">
        <AuthTitle ref={headingRef} tabIndex={-1} >
          {c.done}
        </AuthTitle>
        <p className="text-sm text-muted-foreground">{c.doneText(email.trim())}</p>
      </div>
    );

  return (
    <div className={cn("grid gap-7", className)} data-slot="otp-sign-in" data-stage={stage}>
      {stage === "email" ? (
        <>
          <AuthHeader eyebrow={eyebrow} title={title ?? c.title} description={c.description} />
          <form noValidate onSubmit={send} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-email`}>{c.email}</Label>
              <Input
                ref={emailRef}
                id={`${id}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={c.emailPlaceholder}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailErr(null);
                }}
                aria-invalid={emailErr ? true : undefined}
                aria-describedby={emailErr ? `${id}-email-message` : undefined}
                disabled={pending}
              />
              <FieldMessage id={`${id}-email-message`}>{emailErr}</FieldMessage>
            </div>
            <FormError message={error} />
            <SubmitButton pending={pending} locale={locale} className="mt-1">
              {c.send}
            </SubmitButton>
          </form>
          {(passwordHref || onPassword) && (
            <p className="text-center">
              <AuthLink href={passwordHref} onClick={onPassword}>
                {c.password}
              </AuthLink>
            </p>
          )}
        </>
      ) : (
        <>
          <AuthHeader eyebrow={eyebrow} title={c.codeTitle} description={c.codeDescription(email.trim(), codeLength)} />
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void verify(code);
            }}
            className="grid gap-4"
          >
            <div className="grid gap-2">
              <Label id={`${id}-code-label`}>{c.code}</Label>
              <CodeInput
                ref={codeRef}
                length={codeLength}
                mode={mode}
                group={codeLength === 6 ? 3 : undefined}
                value={code}
                onChange={(v) => {
                  setCode(v);
                  setError(null);
                }}
                onComplete={(v) => void verify(v)}
                invalid={!!error}
                disabled={pending}
                autoFocus
                aria-labelledby={`${id}-code-label`}
                aria-describedby={error ? `${id}-error` : undefined}
              />
            </div>
            <FormError id={`${id}-error`} title={c.failed} message={error} />
            {notice && !error && (
              <p role="status" className="text-[13px] text-muted-foreground">
                {notice}
              </p>
            )}
            <SubmitButton pending={pending} locale={locale}>
              {c.verify}
            </SubmitButton>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button type="button" variant="link" size="sm" onClick={() => void resend()} aria-disabled={left > 0 || undefined} className="px-0">
                {left > 0 ? c.resendIn(formatCountdown(left)) : c.resend}
              </Button>
              <button
                type="button"
                onClick={() => {
                  setStage("email");
                  setError(null);
                  requestAnimationFrame(() => emailRef.current?.focus());
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm text-[13px] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <AuthIcon.ArrowLeft className="size-3.5" />
                {c.change}
              </button>
            </div>
            <p className="text-[12px] text-muted-foreground">{c.spam}</p>
          </form>
        </>
      )}
    </div>
  );
}
