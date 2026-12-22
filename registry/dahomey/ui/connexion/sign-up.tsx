"use client";

/*
 * Creating an account in three short steps: who you are (name, address, password, terms),
 * your organisation (its name, its address, its size), then the code sent to your address.
 * Each step is checked before moving on, Back keeps what was typed, and the particle field
 * beside it travels to a new scene at each step (a lone figure, then planets, then people
 * walking together). The organisation step can be left out.
 */
import * as React from "react";
import { Button } from "@/components/dahomey/button";
import { Checkbox } from "@/components/dahomey/checkbox";
import { Input } from "@/components/dahomey/input";
import { Label } from "@/components/dahomey/label";
import { cn } from "@/lib/utils";
import {
  AuthIcon,
  AuthLink,
  FieldMessage,
  authCopy,
  emailError,
  formatCountdown,
  isStrongEnough,
  runAuth,
  slugify,
  AuthTitle,
  useAuthPulse,
  useAuthScene,
  useCountdown,
  type AuthLocale,
  type AuthResult,
  type AuthSceneValue,
} from "./auth-core";
import { CodeInput } from "./code-input";
import { FormError } from "./form-error";
import { OAuthButtons, type OAuthProvider } from "./oauth-buttons";
import { PasswordField } from "./password-field";
import { orbitClusters } from "./scene-orbit-clusters";
import { spotlightFigure } from "./scene-spotlight-figure";
import { walkingCrowd } from "./scene-walking-crowd";
import { SubmitButton } from "./submit-button";

const SCENES = { account: spotlightFigure, organisation: orbitClusters, verify: walkingCrowd };

export type TeamSize = "solo" | "small" | "medium" | "large";

export type SignUpValues = {
  name: string;
  email: string;
  password: string;
  /** Empty when the organisation step is left out. */
  organisation: { name: string; slug: string; size: TeamSize | null };
};

export type SignUpProps = {
  /** Called at the end of the details: create the account and send the code. `{ error }` stays on the step. */
  onCreate?: (values: SignUpValues) => Promise<AuthResult> | AuthResult;
  /** Checks the code. */
  onVerify?: (code: string, values: SignUpValues) => Promise<AuthResult> | AuthResult;
  /** Sends the code again. */
  onResend?: (email: string) => Promise<AuthResult> | AuthResult;
  /** The account is confirmed. */
  onComplete?: (values: SignUpValues) => void;
  /** Ask for the organisation (step 2). */
  organisation?: boolean;
  /** Shown before the organisation's address (« app.exemple.com/ »). */
  addressPrefix?: string;
  onProvider?: (provider: OAuthProvider) => Promise<AuthResult> | AuthResult;
  providers?: OAuthProvider[] | false;
  soonProviders?: OAuthProvider[];
  termsHref?: string;
  privacyHref?: string;
  signInHref?: string;
  onSignIn?: () => void;
  /** Where « Continuer » goes once everything is done. */
  continueHref?: string;
  codeLength?: number;
  /** Seconds before the code can be sent again. */
  resendAfter?: number;
  /** The scene of each step in the AuthLayout around it (a lone figure, planets, people walking); false keeps the layout's. */
  scenes?: Partial<Record<"account" | "organisation" | "verify", AuthSceneValue>> | false;
  locale?: AuthLocale;
  className?: string;
};

const COPY = {
  fr: {
    steps: ["Compte", "Organisation", "Vérification"],
    stepOf: (i: number, n: number) => `Étape ${i} sur ${n}`,
    account: { title: "Créer un compte", description: "Quelques informations pour commencer. Vous pourrez tout modifier ensuite." },
    name: "Nom complet",
    namePlaceholder: "Ama Houngbo",
    terms: (a: React.ReactNode, b: React.ReactNode) => <>J&apos;accepte les {a} et la {b}.</>,
    termsLink: "conditions d'utilisation",
    privacyLink: "politique de confidentialité",
    next: "Continuer",
    org: { title: "Votre organisation", description: "L'espace que vous partagerez avec votre équipe." },
    orgName: "Nom de l'organisation",
    orgPlaceholder: "Atelier Lagune",
    slug: "Adresse de l'espace",
    slugHint: "Lettres minuscules, chiffres et tirets.",
    size: "Taille de l'équipe",
    sizes: { solo: "Seul", small: "2 à 10", medium: "11 à 50", large: "Plus de 50" } as Record<TeamSize, string>,
    create: "Créer le compte",
    verify: { title: "Vérifiez votre adresse", description: (email: string) => <>Nous avons envoyé un code à <span className="font-medium text-foreground">{email}</span>. Il reste valable 10 minutes.</> },
    code: "Code de vérification",
    confirm: "Vérifier",
    changeEmail: "Modifier l'adresse",
    done: { title: (name: string) => `Bienvenue, ${name}`, description: "Votre compte est prêt. Votre espace vous attend." },
    go: "Ouvrir mon espace",
    already: "Déjà un compte ?",
    signIn: "Se connecter",
    resent: "Un nouveau code est parti.",
  },
  en: {
    steps: ["Account", "Organisation", "Verification"],
    stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
    account: { title: "Create an account", description: "A few details to get started. You can change everything later." },
    name: "Full name",
    namePlaceholder: "Ama Houngbo",
    terms: (a: React.ReactNode, b: React.ReactNode) => <>I accept the {a} and the {b}.</>,
    termsLink: "terms of use",
    privacyLink: "privacy policy",
    next: "Continue",
    org: { title: "Your organisation", description: "The space you will share with your team." },
    orgName: "Organisation name",
    orgPlaceholder: "Lagoon Studio",
    slug: "Workspace address",
    slugHint: "Lower-case letters, digits and dashes.",
    size: "Team size",
    sizes: { solo: "Just me", small: "2 to 10", medium: "11 to 50", large: "More than 50" } as Record<TeamSize, string>,
    create: "Create account",
    verify: { title: "Check your email", description: (email: string) => <>We sent a code to <span className="font-medium text-foreground">{email}</span>. It stays valid for 10 minutes.</> },
    code: "Verification code",
    confirm: "Verify",
    changeEmail: "Change address",
    done: { title: (name: string) => `Welcome, ${name}`, description: "Your account is ready. Your workspace is waiting." },
    go: "Open my workspace",
    already: "Already have an account?",
    signIn: "Sign in",
    resent: "A new code is on its way.",
  },
};

type Step = "account" | "organisation" | "verify" | "done";
const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

export function SignUp({
  onCreate,
  onVerify,
  onResend,
  onComplete,
  organisation = true,
  addressPrefix,
  onProvider,
  providers = ["google", "github"],
  soonProviders,
  termsHref = "#",
  privacyHref = "#",
  signInHref,
  onSignIn,
  continueHref,
  codeLength = 6,
  resendAfter = 30,
  scenes,
  locale = "fr",
  className,
}: SignUpProps) {
  const t = authCopy(locale);
  const c = COPY[locale === "en" ? "en" : "fr"];
  const { pulse, travel } = useAuthPulse();
  const id = React.useId();
  const steps: Step[] = organisation ? ["account", "organisation", "verify"] : ["account", "verify"];
  const [step, setStep] = React.useState<Step>("account");
  const index = steps.indexOf(step);
  const [values, setValues] = React.useState<SignUpValues>({ name: "", email: "", password: "", organisation: { name: "", slug: "", size: null } });
  const [terms, setTerms] = React.useState(false);
  const [slugEdited, setSlugEdited] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string | null>>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [left, restart] = useCountdown(0);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const mounted = React.useRef(false);
  useAuthScene(scenes === false ? null : { ...SCENES, ...scenes }[step === "done" ? "verify" : step]);

  // A new step: the dots travel (islands), and the focus moves to the step's title for screen readers.
  React.useEffect(() => {
    travel(index < 0 ? steps.length : index);
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headingRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const go = (next: Step) => {
    setErrors({});
    setFormError(null);
    setNotice(null);
    setStep(next);
  };

  const set = <K extends keyof SignUpValues>(key: K, value: SignUpValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: null }));
  };
  const setOrg = (patch: Partial<SignUpValues["organisation"]>) => {
    setValues((v) => ({ ...v, organisation: { ...v.organisation, ...patch } }));
    setErrors((e) => ({ ...e, orgName: null, slug: null }));
  };

  /** Shows the errors and focuses the first one; true when there are none. */
  const check = (found: Record<string, string | null>) => {
    setErrors(found);
    const first = Object.keys(found).find((k) => found[k]);
    if (first) document.getElementById(`${id}-${first}`)?.focus();
    return !first;
  };

  const create = async () => {
    pulse();
    setPending(true);
    const message = await runAuth(onCreate && (() => onCreate(values)), t.errors.generic);
    setPending(false);
    if (message) return setFormError(message);
    setCode("");
    restart(resendAfter);
    go("verify");
  };

  const submitAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = check({
      name: values.name.trim() ? null : t.errors.nameRequired,
      email: emailError(values.email, locale),
      password: !values.password ? t.errors.passwordRequired : isStrongEnough(values.password) ? null : t.errors.passwordWeak,
      terms: terms ? null : t.errors.termsRequired,
    });
    if (!ok) return;
    if (organisation) {
      pulse();
      go("organisation");
    } else void create();
  };

  const submitOrg = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = check({
      orgName: values.organisation.name.trim() ? null : t.errors.orgRequired,
      slug: SLUG.test(values.organisation.slug) ? null : t.errors.slugInvalid,
    });
    if (ok) void create();
  };

  const verify = async (value = code) => {
    if (pending) return;
    if (value.length < codeLength) {
      setFormError(t.errors.codeIncomplete(codeLength));
      return;
    }
    pulse();
    setPending(true);
    setFormError(null);
    const message = await runAuth(onVerify && (() => onVerify(value, values)), t.errors.generic);
    setPending(false);
    if (message) {
      setFormError(message);
      setCode("");
      document.getElementById(`${id}-code`)?.focus();
      return;
    }
    go("done");
    onComplete?.(values);
  };

  const resend = async () => {
    if (left > 0 || pending) return;
    setFormError(null);
    const message = await runAuth(onResend && (() => onResend(values.email)), t.errors.generic);
    if (message) return setFormError(message);
    setNotice(c.resent);
    restart(resendAfter);
  };

  const heading = (title: React.ReactNode, description?: React.ReactNode) => (
    <div className="grid gap-2">
      <AuthTitle ref={headingRef} tabIndex={-1} >
        {title}
      </AuthTitle>
      {description && <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{description}</p>}
    </div>
  );

  const fieldProps = (key: string) => ({
    id: `${id}-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${id}-${key}-message` : undefined,
    disabled: pending,
  });

  return (
    <div className={cn("grid gap-7", className)} data-slot="sign-up" data-step={step}>
      {step !== "done" && (
        <nav aria-label={c.stepOf(index + 1, steps.length)} className="grid gap-2.5">
          <div className="flex items-center justify-between text-[12px] text-muted-foreground">
            <span className="font-mono tracking-[0.08em] uppercase">{c.stepOf(index + 1, steps.length)}</span>
            {index > 0 && step !== "verify" && (
              <button type="button" onClick={() => go(steps[index - 1])} className="inline-flex cursor-pointer items-center gap-1 rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                <AuthIcon.ArrowLeft className="size-3.5" />
                {t.back}
              </button>
            )}
          </div>
          <ol className="flex gap-1.5">
            {steps.map((s, i) => {
              const label = c.steps[s === "account" ? 0 : s === "organisation" ? 1 : 2];
              return (
                <li key={s} className="grid flex-1 gap-1.5" aria-current={i === index ? "step" : undefined}>
                  <span className={cn("h-1 rounded-full transition-colors duration-300 motion-reduce:transition-none", i <= index ? "bg-primary" : "bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]")} />
                  <span className={cn("text-[12px]", i === index ? "font-medium text-foreground" : "text-muted-foreground")}>{label}</span>
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      {step === "account" && (
        <>
          {heading(c.account.title, c.account.description)}
          {providers && providers.length > 0 && <OAuthButtons providers={providers} soon={soonProviders} onProvider={onProvider} locale={locale} />}
          <form noValidate onSubmit={submitAccount} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-name`}>{c.name}</Label>
              <Input name="name" autoComplete="name" placeholder={c.namePlaceholder} value={values.name} onChange={(e) => set("name", e.target.value)} {...fieldProps("name")} />
              <FieldMessage id={`${id}-name-message`}>{errors.name}</FieldMessage>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-email`}>{t.email}</Label>
              <Input name="email" type="email" inputMode="email" autoComplete="email" placeholder={t.emailPlaceholder} value={values.email} onChange={(e) => set("email", e.target.value)} {...fieldProps("email")} />
              <FieldMessage id={`${id}-email-message`}>{errors.email}</FieldMessage>
            </div>
            <PasswordField
              id={`${id}-password`}
              name="password"
              value={values.password}
              onChange={(e) => set("password", e.target.value)}
              error={errors.password}
              strength
              rules
              locale={locale}
              disabled={pending}
            />
            <div className="grid gap-1.5">
              <Label className="items-start font-normal text-muted-foreground">
                <Checkbox
                  id={`${id}-terms`}
                  checked={terms}
                  onCheckedChange={(v) => {
                    setTerms(v === true);
                    setErrors((e) => ({ ...e, terms: null }));
                  }}
                  aria-invalid={errors.terms ? true : undefined}
                  aria-describedby={errors.terms ? `${id}-terms-message` : undefined}
                  className="mt-px"
                />
                <span>
                  {c.terms(
                    <a href={termsHref} className="text-foreground underline underline-offset-4">
                      {c.termsLink}
                    </a>,
                    <a href={privacyHref} className="text-foreground underline underline-offset-4">
                      {c.privacyLink}
                    </a>,
                  )}
                </span>
              </Label>
              <FieldMessage id={`${id}-terms-message`}>{errors.terms}</FieldMessage>
            </div>
            <FormError message={formError} />
            <SubmitButton pending={pending} locale={locale} className="mt-1">
              {organisation ? c.next : c.create}
            </SubmitButton>
          </form>
        </>
      )}

      {step === "organisation" && (
        <>
          {heading(c.org.title, c.org.description)}
          <form noValidate onSubmit={submitOrg} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-orgName`}>{c.orgName}</Label>
              <Input
                name="organisation"
                autoComplete="organization"
                placeholder={c.orgPlaceholder}
                value={values.organisation.name}
                onChange={(e) => setOrg({ name: e.target.value, ...(slugEdited ? {} : { slug: slugify(e.target.value) }) })}
                {...fieldProps("orgName")}
              />
              <FieldMessage id={`${id}-orgName-message`}>{errors.orgName}</FieldMessage>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-slug`}>{c.slug}</Label>
              <div className="flex items-center rounded-md bg-input/70 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/20">
                {addressPrefix && <span className="shrink-0 ps-3 font-mono text-[13px] text-muted-foreground">{addressPrefix}</span>}
                <Input
                  name="slug"
                  autoComplete="off"
                  spellCheck={false}
                  value={values.organisation.slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setOrg({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") });
                  }}
                  className={cn("bg-transparent font-mono hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0", addressPrefix && "ps-0.5")}
                  {...fieldProps("slug")}
                  aria-describedby={`${id}-slug-message`}
                />
              </div>
              <FieldMessage id={`${id}-slug-message`} tone={errors.slug ? "error" : "hint"}>
                {errors.slug ?? c.slugHint}
              </FieldMessage>
            </div>
            <fieldset className="grid gap-2" disabled={pending}>
              <legend className="mb-2 text-[13px] font-medium">{c.size}</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(Object.keys(c.sizes) as TeamSize[]).map((size) => (
                  <label
                    key={size}
                    className="relative flex h-10 cursor-pointer items-center justify-center rounded-md bg-input/70 px-2 text-[13px] text-muted-foreground transition-colors hover:bg-input has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background motion-reduce:transition-none"
                  >
                    <input type="radio" name="size" value={size} checked={values.organisation.size === size} onChange={() => setOrg({ size })} className="sr-only" />
                    {c.sizes[size]}
                  </label>
                ))}
              </div>
            </fieldset>
            <FormError message={formError} />
            <SubmitButton pending={pending} locale={locale} className="mt-1">
              {c.create}
            </SubmitButton>
          </form>
        </>
      )}

      {step === "verify" && (
        <>
          {heading(c.verify.title, c.verify.description(values.email))}
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void verify();
            }}
            className="grid gap-4"
          >
            <div className="grid gap-2">
              <Label id={`${id}-code-label`}>{c.code}</Label>
              <CodeInput
                id={`${id}-code`}
                length={codeLength}
                value={code}
                onChange={(v) => {
                  setCode(v);
                  setFormError(null);
                }}
                onComplete={(v) => void verify(v)}
                invalid={!!formError}
                disabled={pending}
                autoFocus
                aria-labelledby={`${id}-code-label`}
              />
            </div>
            <FormError message={formError} />
            {notice && !formError && (
              <p role="status" className="text-[13px] text-muted-foreground">
                {notice}
              </p>
            )}
            <SubmitButton pending={pending} locale={locale}>
              {c.confirm}
            </SubmitButton>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted-foreground">
              <Button type="button" variant="link" size="sm" onClick={() => void resend()} aria-disabled={left > 0 || undefined} className="px-0">
                {left > 0 ? t.resendIn(formatCountdown(left)) : t.resend}
              </Button>
              <AuthLink onClick={() => go("account")}>{c.changeEmail}</AuthLink>
            </div>
          </form>
        </>
      )}

      {step === "done" && (
        <div className="grid gap-6">
          {heading(c.done.title(values.name.trim().split(/\s+/)[0] ?? ""), c.done.description)}
          {continueHref && (
            <a href={continueHref} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--primary),black_12%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none">
              {c.go}
              <AuthIcon.ArrowRight />
            </a>
          )}
        </div>
      )}

      {step === "account" && (signInHref || onSignIn) && (
        <p className="text-center text-[13px] text-muted-foreground">
          {c.already}{" "}
          <AuthLink href={signInHref} onClick={onSignIn}>
            {c.signIn}
          </AuthLink>
        </p>
      )}
    </div>
  );
}
