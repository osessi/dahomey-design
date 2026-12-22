"use client";

/*
 * Choosing a new password from the link of a reset e-mail: the password with its strength
 * and rules, typed twice, then a confirmation with the way back to sign in. A link that has
 * expired or was already used gets its own screen, with the way to ask for a new one.
 */
import * as React from "react";
import { cn } from "@/lib/utils";
import { AuthHeader, AuthIcon, AuthLink, authCopy, isStrongEnough, runAuth, useAuthPulse, useAuthScene, type AuthLocale, type AuthResult, type AuthSceneValue } from "./auth-core";
import { emptyChair } from "./scene-empty-chair";
import { FormError } from "./form-error";
import { PasswordField } from "./password-field";
import { SubmitButton } from "./submit-button";

export type ResetPasswordProps = {
  /** Saves the new password. */
  onReset?: (password: string) => Promise<AuthResult> | AuthResult;
  /** The link has expired or was used: show that instead of the form. */
  expired?: boolean;
  /** Where to ask for a new link. */
  forgotHref?: string;
  onForgot?: () => void;
  /** Where to sign in once the password is changed. */
  signInHref?: string;
  onSignIn?: () => void;
  /** For the browser's password manager: the account's address (kept in a hidden field). */
  email?: string;
  minLength?: number;
  locale?: AuthLocale;
  /** The scene shown in the AuthLayout around it while it is there; null keeps the layout's. */
  scene?: AuthSceneValue | null;
  className?: string;
};

const COPY = {
  fr: {
    title: "Choisir un nouveau mot de passe",
    description: "Il remplacera l'ancien sur tous vos appareils.",
    save: "Enregistrer le mot de passe",
    doneTitle: "Mot de passe modifié",
    doneText: "Vous pouvez vous connecter avec votre nouveau mot de passe.",
    signIn: "Se connecter",
    expiredTitle: "Ce lien ne fonctionne plus",
    expiredText: "Il a expiré ou a déjà servi. Demandez-en un nouveau : il arrive en quelques secondes.",
    newLink: "Demander un nouveau lien",
  },
  en: {
    title: "Choose a new password",
    description: "It will replace the old one on all your devices.",
    save: "Save the password",
    doneTitle: "Password changed",
    doneText: "You can now sign in with your new password.",
    signIn: "Sign in",
    expiredTitle: "This link no longer works",
    expiredText: "It has expired or was already used. Ask for a new one: it arrives in seconds.",
    newLink: "Ask for a new link",
  },
};

const BUTTON =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--primary),black_12%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none cursor-pointer motion-reduce:transition-none";

/** A link, or a button when there is only a handler. */
function Action({ href, onClick, children }: { href?: string; onClick?: () => void; children: React.ReactNode }) {
  if (href)
    return (
      <a href={href} className={BUTTON}>
        {children}
      </a>
    );
  if (!onClick) return null;
  return (
    <button type="button" onClick={onClick} className={BUTTON}>
      {children}
    </button>
  );
}

export function ResetPassword({ onReset, expired = false, forgotHref, onForgot, signInHref, onSignIn, email, minLength = 8, locale = "fr", scene = emptyChair, className }: ResetPasswordProps) {
  const t = authCopy(locale);
  const c = COPY[locale === "en" ? "en" : "fr"];
  const { pulse } = useAuthPulse();
  useAuthScene(scene);
  const id = React.useId();
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [errors, setErrors] = React.useState<{ password?: string | null; confirm?: string | null }>({});
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const passwordRef = React.useRef<HTMLInputElement>(null);
  const confirmRef = React.useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const next = {
      password: !password ? t.errors.passwordRequired : isStrongEnough(password, minLength) ? null : t.errors.passwordWeak,
      confirm: password && confirm !== password ? t.errors.passwordMismatch : null,
    };
    setErrors(next);
    setError(null);
    if (next.password) return passwordRef.current?.focus();
    if (next.confirm) return confirmRef.current?.focus();
    pulse();
    setPending(true);
    const message = await runAuth(onReset && (() => onReset(password)), t.errors.generic);
    setPending(false);
    if (message) return setError(message);
    setDone(true);
  };

  if (expired)
    return (
      <div className={cn("grid gap-7", className)} data-slot="reset-password" data-stage="expired">
        <span className="grid size-11 place-items-center rounded-lg bg-muted text-foreground" aria-hidden="true">
          <AuthIcon.Lock className="size-5" />
        </span>
        <AuthHeader title={c.expiredTitle} description={c.expiredText} />
        <Action href={forgotHref} onClick={onForgot}>
          {c.newLink}
        </Action>
      </div>
    );

  if (done)
    return (
      <div className={cn("grid gap-7", className)} data-slot="reset-password" data-stage="done" role="status">
        <AuthHeader title={c.doneTitle} description={c.doneText} />
        <Action href={signInHref} onClick={onSignIn}>
          {c.signIn}
          <AuthIcon.ArrowRight />
        </Action>
      </div>
    );

  return (
    <div className={cn("grid gap-7", className)} data-slot="reset-password" data-stage="form">
      <AuthHeader title={c.title} description={c.description} />
      <form noValidate onSubmit={submit} className="grid gap-4">
        {email && <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />}
        <PasswordField
          ref={passwordRef}
          id={`${id}-password`}
          name="password"
          label={t.newPassword}
          autoComplete="new-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((x) => ({ ...x, password: null }));
          }}
          error={errors.password}
          strength
          rules
          minLength={minLength}
          disabled={pending}
          locale={locale}
        />
        <PasswordField
          ref={confirmRef}
          id={`${id}-confirm`}
          name="confirm"
          label={t.confirmPassword}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            setErrors((x) => ({ ...x, confirm: null }));
          }}
          error={errors.confirm}
          disabled={pending}
          locale={locale}
        />
        <FormError message={error} />
        <SubmitButton pending={pending} locale={locale} className="mt-1">
          {c.save}
        </SubmitButton>
      </form>
      {(signInHref || onSignIn) && (
        <p className="text-center">
          <AuthLink href={signInHref} onClick={onSignIn}>
            {locale === "en" ? "Back to sign in" : "Retour à la connexion"}
          </AuthLink>
        </p>
      )}
    </div>
  );
}
