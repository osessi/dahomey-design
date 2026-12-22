"use client";

/*
 * The screens around an e-mail confirmation link: « check your inbox » right after sign-up
 * (with a countdown before sending again and a way to change the address), « address
 * confirmed » when the link is opened, and « this link has expired » when it is too late.
 */
import * as React from "react";
import { Button } from "@/components/dahomey/button";
import { cn } from "@/lib/utils";
import { AuthHeader, AuthIcon, AuthLink, authCopy, formatCountdown, runAuth, useAuthPulse, useAuthScene, useCountdown, type AuthLocale, type AuthResult, type AuthSceneValue } from "./auth-core";
import { dustHorizon } from "./scene-dust-horizon";
import { FormError } from "./form-error";

export type CheckEmailStatus = "sent" | "verified" | "expired";

export type CheckEmailProps = {
  status?: CheckEmailStatus;
  /** The address the link went to. */
  email?: string;
  /** Sends the link again. */
  onResend?: (email: string) => Promise<AuthResult> | AuthResult;
  /** « Modifier l'adresse » */
  onChangeEmail?: () => void;
  /** Where « Continuer » goes once the address is confirmed. */
  continueHref?: string;
  onContinue?: () => void;
  /** Seconds before the link can be sent again; the countdown starts on arrival. */
  resendAfter?: number;
  locale?: AuthLocale;
  /** The scene shown in the AuthLayout around it while it is there; null keeps the layout's. */
  scene?: AuthSceneValue | null;
  className?: string;
};

const COPY = {
  fr: {
    sent: { title: "Confirmez votre adresse", text: (e: React.ReactNode) => <>Nous avons envoyé un lien à {e}. Ouvrez-le pour activer votre compte.</> },
    verified: { title: "Adresse confirmée", text: "Merci. Votre compte est actif : vous pouvez continuer." },
    expired: { title: "Ce lien a expiré", text: "Les liens de confirmation restent valables 24 heures. Demandez-en un nouveau." },
    yourAddress: "votre adresse",
    spam: "Rien reçu ? Regardez dans les indésirables, ou vérifiez l'adresse.",
    change: "Modifier l'adresse",
    resent: "Un nouveau lien est parti.",
    continue: "Continuer",
    newLink: "Envoyer un nouveau lien",
  },
  en: {
    sent: { title: "Confirm your address", text: (e: React.ReactNode) => <>We sent a link to {e}. Open it to activate your account.</> },
    verified: { title: "Address confirmed", text: "Thank you. Your account is active: you can carry on." },
    expired: { title: "This link has expired", text: "Confirmation links stay valid for 24 hours. Ask for a new one." },
    yourAddress: "your address",
    spam: "Nothing yet? Check your spam folder, or check the address.",
    change: "Change address",
    resent: "A new link is on its way.",
    continue: "Continue",
    newLink: "Send a new link",
  },
};

export function CheckEmail({ status = "sent", email = "", onResend, onChangeEmail, continueHref, onContinue, resendAfter = 30, locale = "fr", scene = dustHorizon, className }: CheckEmailProps) {
  const t = authCopy(locale);
  const c = COPY[locale === "en" ? "en" : "fr"];
  const { pulse } = useAuthPulse();
  useAuthScene(scene);
  const [left, restart] = useCountdown(status === "sent" ? resendAfter : 0);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const resend = async () => {
    if (left > 0 || pending) return;
    pulse();
    setPending(true);
    setError(null);
    const message = await runAuth(onResend && (() => onResend(email)), t.errors.generic);
    setPending(false);
    if (message) return setError(message);
    setNotice(c.resent);
    restart(resendAfter);
  };

  const address = email ? <span className="font-medium text-foreground">{email}</span> : c.yourAddress;
  const icon = status === "expired" ? <AuthIcon.Lock className="size-5" /> : <AuthIcon.Mail className="size-5" />;

  return (
    <div className={cn("grid gap-7", className)} data-slot="check-email" data-status={status}>
      <span className="grid size-11 place-items-center rounded-lg bg-muted text-foreground" aria-hidden="true">
        {icon}
      </span>
      <AuthHeader title={c[status].title} description={status === "sent" ? c.sent.text(address) : c[status].text} />

      {status === "verified" ? (
        (continueHref || onContinue) &&
        (continueHref ? (
          <a
            href={continueHref}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--primary),black_12%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-reduce:transition-none"
          >
            {c.continue}
            <AuthIcon.ArrowRight />
          </a>
        ) : (
          <Button size="lg" className="w-full" onClick={onContinue}>
            {c.continue}
            <AuthIcon.ArrowRight />
          </Button>
        ))
      ) : (
        <div className="grid gap-4">
          {status === "sent" && <p className="text-[13px] text-muted-foreground">{c.spam}</p>}
          <FormError message={error} />
          {notice && !error && (
            <p role="status" className="text-[13px] text-muted-foreground">
              {notice}
            </p>
          )}
          <Button
            type="button"
            variant={status === "expired" ? "primary" : "soft"}
            size="lg"
            className="w-full"
            loading={pending}
            aria-disabled={left > 0 || undefined}
            onClick={() => void resend()}
          >
            {left > 0 ? t.resendIn(formatCountdown(left)) : status === "expired" ? c.newLink : t.resend}
          </Button>
          {onChangeEmail && (
            <p className="text-center">
              <AuthLink onClick={onChangeEmail}>{c.change}</AuthLink>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
