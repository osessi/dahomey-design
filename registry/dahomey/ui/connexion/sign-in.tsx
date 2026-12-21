"use client";

/*
 * Sign in with an email address and a password, or with Google or GitHub. The fields are
 * checked before your handler runs (a missing or malformed address, an empty password), the
 * first wrong field takes the focus, and the handler's answer shows above the button.
 */
import * as React from "react";
import { Checkbox } from "@/components/dahomey/checkbox";
import { Input } from "@/components/dahomey/input";
import { Label } from "@/components/dahomey/label";
import { cn } from "@/lib/utils";
import { AuthHeader, AuthLink, FieldMessage, authCopy, emailError, runAuth, useAuthPulse, type AuthLocale, type AuthResult } from "./auth-core";
import { FormError } from "./form-error";
import { OAuthButtons, type OAuthProvider } from "./oauth-buttons";
import { PasswordField } from "./password-field";
import { SubmitButton } from "./submit-button";

export type SignInValues = { email: string; password: string; remember: boolean };

export type SignInProps = {
  /** Checks the credentials; answer `{ error }` to show why it failed. */
  onSubmit?: (values: SignInValues) => Promise<AuthResult> | AuthResult;
  /** Google or GitHub pressed. */
  onProvider?: (provider: OAuthProvider) => Promise<AuthResult> | AuthResult;
  /** The social providers, or false for none. */
  providers?: OAuthProvider[] | false;
  /** Providers shown as coming soon. */
  soonProviders?: OAuthProvider[];
  /** « Mot de passe oublié ? » */
  forgotHref?: string;
  onForgot?: () => void;
  /** « Créer un compte » */
  signUpHref?: string;
  onSignUp?: () => void;
  /** « Recevoir un code par e-mail », for a sign-in without password. */
  codeHref?: string;
  onCode?: () => void;
  /** Show « Rester connecté ». */
  remember?: boolean;
  defaultEmail?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  locale?: AuthLocale;
  className?: string;
};

const COPY = {
  fr: {
    title: "Se connecter",
    description: "Content de vous revoir. Reprenez là où vous en étiez.",
    forgot: "Mot de passe oublié ?",
    remember: "Rester connecté sur cet appareil",
    submit: "Se connecter",
    noAccount: "Pas encore de compte ?",
    signUp: "Créer un compte",
    code: "Recevoir un code par e-mail",
    failed: "Connexion impossible",
  },
  en: {
    title: "Sign in",
    description: "Good to see you again. Pick up where you left off.",
    forgot: "Forgot password?",
    remember: "Stay signed in on this device",
    submit: "Sign in",
    noAccount: "No account yet?",
    signUp: "Create an account",
    code: "Get a code by email",
    failed: "Could not sign you in",
  },
};

export function SignIn({
  onSubmit,
  onProvider,
  providers = ["google", "github"],
  soonProviders,
  forgotHref,
  onForgot,
  signUpHref,
  onSignUp,
  codeHref,
  onCode,
  remember: showRemember = true,
  defaultEmail = "",
  title,
  description,
  locale = "fr",
  className,
}: SignInProps) {
  const t = authCopy(locale);
  const c = COPY[locale === "en" ? "en" : "fr"];
  const { pulse } = useAuthPulse();
  const id = React.useId();
  const emailRef = React.useRef<HTMLInputElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);
  const [email, setEmail] = React.useState(defaultEmail);
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [errors, setErrors] = React.useState<{ email?: string | null; password?: string | null }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const next = { email: emailError(email, locale), password: password ? null : t.errors.passwordRequired };
    setErrors(next);
    setFormError(null);
    if (next.email) return emailRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();
    pulse();
    setPending(true);
    const message = await runAuth(onSubmit && (() => onSubmit({ email: email.trim(), password, remember })), t.errors.generic);
    setPending(false);
    if (message) {
      setFormError(message);
      passwordRef.current?.select();
    }
  };

  return (
    <div className={cn("grid gap-7", className)} data-slot="sign-in">
      <AuthHeader title={title ?? c.title} description={description ?? c.description} />
      {providers && providers.length > 0 && <OAuthButtons providers={providers} soon={soonProviders} onProvider={onProvider} disabled={pending} locale={locale} />}
      <form noValidate onSubmit={submit} className="grid gap-4" aria-describedby={formError ? `${id}-form` : undefined}>
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-email`}>{t.email}</Label>
          <Input
            ref={emailRef}
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder={t.emailPlaceholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((x) => ({ ...x, email: null }));
            }}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? `${id}-email-message` : undefined}
            disabled={pending}
          />
          <FieldMessage id={`${id}-email-message`}>{errors.email}</FieldMessage>
        </div>
        <PasswordField
          ref={passwordRef}
          id={`${id}-password`}
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((x) => ({ ...x, password: null }));
          }}
          error={errors.password}
          disabled={pending}
          locale={locale}
          aside={(forgotHref || onForgot) && <AuthLink href={forgotHref} onClick={onForgot}>{c.forgot}</AuthLink>}
        />
        {showRemember && (
          <Label className="font-normal text-muted-foreground">
            <Checkbox name="remember" checked={remember} onCheckedChange={(v) => setRemember(v === true)} disabled={pending} />
            {c.remember}
          </Label>
        )}
        <FormError id={`${id}-form`} title={c.failed} message={formError} />
        <SubmitButton pending={pending} locale={locale} className="mt-1">
          {c.submit}
        </SubmitButton>
      </form>
      {(codeHref || onCode || signUpHref || onSignUp) && (
        <div className="grid gap-2 text-center text-[13px] text-muted-foreground">
          {(codeHref || onCode) && (
            <p>
              <AuthLink href={codeHref} onClick={onCode}>
                {c.code}
              </AuthLink>
            </p>
          )}
          {(signUpHref || onSignUp) && (
            <p>
              {c.noAccount}{" "}
              <AuthLink href={signUpHref} onClick={onSignUp}>
                {c.signUp}
              </AuthLink>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
