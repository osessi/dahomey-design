"use client";

/*
 * Joining an organisation from an invitation link. The invitation says who invites, to which
 * organisation and with which role. Signed in already: accept or decline. New here: a name and
 * a password create the account for the invited address. Existing account: the password signs
 * in and joins. An expired invitation says so and who to ask.
 */
import * as React from "react";
import { Button } from "@/components/dahomey/button";
import { Input } from "@/components/dahomey/input";
import { Label } from "@/components/dahomey/label";
import { cn } from "@/lib/utils";
import { AuthIcon, FieldMessage, OrgMark, authCopy, isStrongEnough, runAuth, AuthTitle, useAuthPulse, type AuthLocale, type AuthResult } from "./auth-core";
import { FormError } from "./form-error";
import { PasswordField } from "./password-field";
import { SubmitButton } from "./submit-button";

export type Invitation = {
  organisation: { name: string; /** A real logo URL; initials otherwise. */ logo?: string };
  /** The person who sent it. */
  inviter?: string;
  /** The role offered, in words (« Administrateur », « Formateur »). */
  role?: string;
  /** The invited address. */
  email: string;
};

export type AcceptInviteProps = {
  invitation: Invitation;
  /** Who is opening the link: signed in already, a new person, or someone with an account. */
  account?: "signed-in" | "new" | "existing";
  /** Accepts; for a new account, `name` and `password` come with it, for an existing one, `password`. */
  onAccept?: (values: { name?: string; password?: string }) => Promise<AuthResult> | AuthResult;
  onDecline?: () => Promise<AuthResult> | AuthResult;
  /** The invitation has expired or was withdrawn. */
  expired?: boolean;
  /** Where « Ouvrir l'espace » goes once joined. */
  continueHref?: string;
  /** « Mot de passe oublié ? » for an existing account. */
  forgotHref?: string;
  locale?: AuthLocale;
  className?: string;
};

const COPY = {
  fr: {
    invited: (who?: string) => (who ? `${who} vous invite à rejoindre` : "Vous êtes invité à rejoindre"),
    as: "Rôle",
    signedIn: (e: string) => <>Vous êtes connecté avec <span className="font-medium text-foreground">{e}</span>.</>,
    accept: "Accepter l'invitation",
    decline: "Refuser",
    newText: (e: string) => <>Créez votre compte pour <span className="font-medium text-foreground">{e}</span>.</>,
    name: "Nom complet",
    create: "Créer mon compte et rejoindre",
    existingText: (e: string) => <>Connectez-vous avec <span className="font-medium text-foreground">{e}</span> pour rejoindre.</>,
    join: "Se connecter et rejoindre",
    forgot: "Mot de passe oublié ?",
    joined: (o: string) => `Vous avez rejoint ${o}`,
    joinedText: "Votre espace est prêt.",
    open: "Ouvrir l'espace",
    declined: "Invitation refusée",
    declinedText: (who?: string) => (who ? `Nous avons prévenu ${who}.` : "La personne qui vous a invité sera prévenue."),
    expired: "Cette invitation a expiré",
    expiredText: (who?: string) => (who ? `Demandez à ${who} de vous en envoyer une nouvelle.` : "Demandez à la personne qui vous a invité d'en envoyer une nouvelle."),
    joinTitle: (o: string) => `Rejoindre ${o}`,
  },
  en: {
    invited: (who?: string) => (who ? `${who} invites you to join` : "You are invited to join"),
    as: "Role",
    signedIn: (e: string) => <>You are signed in as <span className="font-medium text-foreground">{e}</span>.</>,
    accept: "Accept the invitation",
    decline: "Decline",
    newText: (e: string) => <>Create your account for <span className="font-medium text-foreground">{e}</span>.</>,
    name: "Full name",
    create: "Create my account and join",
    existingText: (e: string) => <>Sign in as <span className="font-medium text-foreground">{e}</span> to join.</>,
    join: "Sign in and join",
    forgot: "Forgot password?",
    joined: (o: string) => `You joined ${o}`,
    joinedText: "Your workspace is ready.",
    open: "Open the workspace",
    declined: "Invitation declined",
    declinedText: (who?: string) => (who ? `We let ${who} know.` : "The person who invited you will be told."),
    expired: "This invitation has expired",
    expiredText: (who?: string) => (who ? `Ask ${who} to send you a new one.` : "Ask the person who invited you to send a new one."),
    joinTitle: (o: string) => `Join ${o}`,
  },
};

export function AcceptInvite({ invitation, account = "signed-in", onAccept, onDecline, expired = false, continueHref, forgotHref, locale = "fr", className }: AcceptInviteProps) {
  const t = authCopy(locale);
  const c = COPY[locale === "en" ? "en" : "fr"];
  const { pulse } = useAuthPulse();
  const id = React.useId();
  const [name, setName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<{ name?: string | null; password?: string | null }>({});
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<"accept" | "decline" | null>(null);
  const [outcome, setOutcome] = React.useState<"joined" | "declined" | null>(null);
  const nameRef = React.useRef<HTMLInputElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const org = invitation.organisation.name;

  React.useEffect(() => {
    if (outcome) headingRef.current?.focus();
  }, [outcome]);

  const accept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const next = {
      name: account === "new" && !name.trim() ? t.errors.nameRequired : null,
      password:
        account === "signed-in" ? null : !password ? t.errors.passwordRequired : account === "new" && !isStrongEnough(password) ? t.errors.passwordWeak : null,
    };
    setErrors(next);
    setError(null);
    if (next.name) return nameRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();
    pulse();
    setPending("accept");
    const values = account === "new" ? { name: name.trim(), password } : account === "existing" ? { password } : {};
    const message = await runAuth(onAccept && (() => onAccept(values)), t.errors.generic);
    setPending(null);
    if (message) return setError(message);
    setOutcome("joined");
  };

  const decline = async () => {
    if (pending) return;
    setPending("decline");
    setError(null);
    const message = await runAuth(onDecline, t.errors.generic);
    setPending(null);
    if (message) return setError(message);
    setOutcome("declined");
  };

  const card = (
    <div className="flex items-center gap-3.5 rounded-xl bg-muted/60 p-4">
      <OrgMark name={org} logo={invitation.organisation.logo} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold">{org}</p>
        {invitation.role && (
          <p className="text-[13px] text-muted-foreground">
            {c.as} : <span className="text-foreground">{invitation.role}</span>
          </p>
        )}
      </div>
    </div>
  );

  const title = (text: React.ReactNode, focusable = false) => (
    <AuthTitle ref={focusable ? headingRef : undefined} tabIndex={focusable ? -1 : undefined} >
      {text}
    </AuthTitle>
  );

  if (expired)
    return (
      <div className={cn("grid gap-6", className)} data-slot="accept-invite" data-stage="expired">
        {card}
        <div className="grid gap-2">
          {title(c.expired)}
          <p className="text-sm text-muted-foreground">{c.expiredText(invitation.inviter)}</p>
        </div>
      </div>
    );

  if (outcome)
    return (
      <div className={cn("grid gap-6", className)} data-slot="accept-invite" data-stage={outcome} role="status">
        {card}
        <div className="grid gap-2">
          {title(outcome === "joined" ? c.joined(org) : c.declined, true)}
          <p className="text-sm text-muted-foreground">{outcome === "joined" ? c.joinedText : c.declinedText(invitation.inviter)}</p>
        </div>
        {outcome === "joined" && continueHref && (
          <a
            href={continueHref}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--primary),black_12%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-reduce:transition-none"
          >
            {c.open}
            <AuthIcon.ArrowRight />
          </a>
        )}
      </div>
    );

  return (
    <div className={cn("grid gap-6", className)} data-slot="accept-invite" data-stage="form">
      <div className="grid gap-3">
        <p className="text-sm text-muted-foreground">{c.invited(invitation.inviter)}</p>
        {card}
      </div>
      <form noValidate onSubmit={accept} className="grid gap-4">
        {title(c.joinTitle(org))}
        <p className="-mt-2 text-sm text-muted-foreground">{account === "signed-in" ? c.signedIn(invitation.email) : account === "new" ? c.newText(invitation.email) : c.existingText(invitation.email)}</p>
        {account !== "signed-in" && <input type="email" name="username" autoComplete="username" value={invitation.email} readOnly hidden />}
        {account === "new" && (
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-name`}>{c.name}</Label>
            <Input
              ref={nameRef}
              id={`${id}-name`}
              name="name"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((x) => ({ ...x, name: null }));
              }}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? `${id}-name-message` : undefined}
              disabled={!!pending}
            />
            <FieldMessage id={`${id}-name-message`}>{errors.name}</FieldMessage>
          </div>
        )}
        {account !== "signed-in" && (
          <PasswordField
            ref={passwordRef}
            id={`${id}-password`}
            name="password"
            autoComplete={account === "new" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((x) => ({ ...x, password: null }));
            }}
            error={errors.password}
            strength={account === "new"}
            disabled={!!pending}
            locale={locale}
            aside={
              account === "existing" && forgotHref ? (
                <a href={forgotHref} className="text-[13px] font-medium underline underline-offset-4">
                  {c.forgot}
                </a>
              ) : undefined
            }
          />
        )}
        <FormError message={error} />
        <div className={cn("grid gap-2.5", onDecline && account === "signed-in" && "sm:grid-cols-[minmax(0,1fr)_auto]")}>
          <SubmitButton pending={pending === "accept"} disabled={pending === "decline"} locale={locale}>
            {account === "signed-in" ? c.accept : account === "new" ? c.create : c.join}
          </SubmitButton>
          {onDecline && (
            <Button type="button" variant="ghost" size="lg" loading={pending === "decline"} disabled={pending === "accept"} onClick={() => void decline()}>
              {c.decline}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
