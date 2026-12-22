"use client";

/*
 * Asking for a new password: the address, then a confirmation that a link left, worded so it
 * does not tell whether an account exists for that address. The link can be sent again after
 * a countdown, or another address used.
 */
import * as React from "react";
import { Button } from "@/components/dahomey/button";
import { Input } from "@/components/dahomey/input";
import { Label } from "@/components/dahomey/label";
import { cn } from "@/lib/utils";
import { AuthHeader, AuthIcon, AuthLink, FieldMessage, authCopy, emailError, formatCountdown, runAuth, useAuthPulse, useAuthScene, useCountdown, type AuthLocale, type AuthResult, type AuthSceneValue } from "./auth-core";
import { emptyChair } from "./scene-empty-chair";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

export type ForgotPasswordProps = {
  /** Sends the reset link. */
  onRequest?: (email: string) => Promise<AuthResult> | AuthResult;
  /** How long the link stays valid, in words (« 1 heure »). */
  expiresIn?: string;
  /** Seconds before the link can be sent again. */
  resendAfter?: number;
  defaultEmail?: string;
  /** « Retour à la connexion » */
  signInHref?: string;
  onSignIn?: () => void;
  locale?: AuthLocale;
  /** The scene shown in the AuthLayout around it while it is there; null keeps the layout's. */
  scene?: AuthSceneValue | null;
  className?: string;
};

const COPY = {
  fr: {
    title: "Mot de passe oublié",
    description: "Indiquez l'adresse de votre compte : nous vous enverrons un lien pour en choisir un nouveau.",
    send: "Envoyer le lien",
    sentTitle: "Vérifiez votre boîte",
    sentText: (email: string) => <>Si un compte existe pour <span className="font-medium text-foreground">{email}</span>, un lien de réinitialisation vient de partir.</>,
    expires: (d: string) => `Le lien reste valable ${d}.`,
    other: "Utiliser une autre adresse",
    resent: "Un nouveau lien est parti.",
    back: "Retour à la connexion",
    spam: "Rien reçu ? Regardez dans les indésirables.",
  },
  en: {
    title: "Forgot password",
    description: "Enter your account's address: we will send you a link to choose a new one.",
    send: "Send the link",
    sentTitle: "Check your inbox",
    sentText: (email: string) => <>If an account exists for <span className="font-medium text-foreground">{email}</span>, a reset link is on its way.</>,
    expires: (d: string) => `The link stays valid for ${d}.`,
    other: "Use another address",
    resent: "A new link is on its way.",
    back: "Back to sign in",
    spam: "Nothing yet? Check your spam folder.",
  },
};

export function ForgotPassword({ onRequest, expiresIn, resendAfter = 30, defaultEmail = "", signInHref, onSignIn, locale = "fr", scene = emptyChair, className }: ForgotPasswordProps) {
  const t = authCopy(locale);
  const c = COPY[locale === "en" ? "en" : "fr"];
  const { pulse } = useAuthPulse();
  useAuthScene(scene);
  const id = React.useId();
  const [email, setEmail] = React.useState(defaultEmail);
  const [emailErr, setEmailErr] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [left, restart] = useCountdown(0);
  const emailRef = React.useRef<HTMLInputElement>(null);

  const request = async (again = false) => {
    pulse();
    setPending(true);
    setError(null);
    const message = await runAuth(onRequest && (() => onRequest(email.trim())), t.errors.generic);
    setPending(false);
    if (message) return setError(message);
    setSent(true);
    setNotice(again ? c.resent : null);
    restart(resendAfter);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const err = emailError(email, locale);
    setEmailErr(err);
    if (err) return emailRef.current?.focus();
    void request();
  };

  const back = (signInHref || onSignIn) && (
    <p className="text-center">
      <AuthLink href={signInHref} onClick={onSignIn}>
        {c.back}
      </AuthLink>
    </p>
  );

  if (sent)
    return (
      <div className={cn("grid gap-7", className)} data-slot="forgot-password" data-stage="sent">
        <span className="grid size-11 place-items-center rounded-lg bg-muted text-foreground" aria-hidden="true">
          <AuthIcon.Mail className="size-5" />
        </span>
        <AuthHeader title={c.sentTitle} description={c.sentText(email.trim())} />
        <div className="grid gap-3 text-[13px] text-muted-foreground">
          {expiresIn && <p>{c.expires(expiresIn)}</p>}
          <p>{c.spam}</p>
        </div>
        <FormError message={error} />
        {notice && !error && (
          <p role="status" className="text-[13px] text-muted-foreground">
            {notice}
          </p>
        )}
        <div className="grid gap-2.5">
          <Button type="button" variant="soft" size="lg" loading={pending} onClick={() => left === 0 && void request(true)} aria-disabled={left > 0 || undefined} className="w-full">
            {left > 0 ? t.resendIn(formatCountdown(left)) : t.resend}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="w-full"
            onClick={() => {
              setSent(false);
              setNotice(null);
              requestAnimationFrame(() => emailRef.current?.select());
            }}
          >
            {c.other}
          </Button>
        </div>
        {back}
      </div>
    );

  return (
    <div className={cn("grid gap-7", className)} data-slot="forgot-password" data-stage="request">
      <AuthHeader title={c.title} description={c.description} />
      <form noValidate onSubmit={submit} className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-email`}>{t.email}</Label>
          <Input
            ref={emailRef}
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={t.emailPlaceholder}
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
      {back}
    </div>
  );
}
