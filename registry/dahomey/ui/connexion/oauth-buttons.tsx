"use client";

/*
 * Sign in with Google or GitHub: real buttons that call your handler, one at a time (the one
 * pressed shows the loader, the others wait), with the « ou » rule under them. A provider not
 * wired yet can be shown as coming soon: it stays visible, says so, and cannot be pressed.
 *
 * The marks are the providers' own (Google's four-colour G, GitHub's mark in the text colour):
 * trademarks of Google LLC and GitHub, Inc., used only to name the provider.
 */
import * as React from "react";
import { Button } from "@/components/dahomey/button";
import { cn } from "@/lib/utils";
import { AuthDivider, AuthIcon, authCopy, runAuth, type AuthLocale, type AuthResult } from "./auth-core";
import { FormError } from "./form-error";

export type OAuthProvider = "google" | "github";

const NAMES: Record<OAuthProvider, string> = { google: "Google", github: "GitHub" };

/** Google's « G », in its four official colours. */
export function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" className={cn("size-[18px] shrink-0", className)}>
      <path d="M18.75 10.19c0-.72-.06-1.24-.19-1.79H10.18v3.25h4.92c-.1.81-.64 2.02-1.83 2.84l-.02.11 2.65 2.01.18.02c1.69-1.53 2.67-3.77 2.67-6.44Z" fill="#4285F4" />
      <path d="M10.18 18.75c2.41 0 4.43-.78 5.91-2.12l-2.82-2.14c-.75.52-1.76.88-3.09.88-2.36 0-4.37-1.53-5.08-3.64l-.1.01-2.76 2.09-.04.1c1.47 2.86 4.48 4.82 7.98 4.82Z" fill="#34A853" />
      <path d="M5.1 11.73A5.36 5.36 0 0 1 4.8 10c0-.6.11-1.19.29-1.73l-.01-.12-2.79-2.12-.09.04A8.73 8.73 0 0 0 1.25 10c0 1.41.35 2.74.95 3.93l2.9-2.2Z" fill="#FBBC05" />
      <path d="M10.18 4.63c1.68 0 2.81.71 3.45 1.31l2.52-2.41C14.6 2.12 12.59 1.25 10.18 1.25c-3.49 0-6.51 1.96-7.98 4.82l2.89 2.2c.72-2.11 2.73-3.64 5.09-3.64Z" fill="#EA4335" />
    </svg>
  );
}

/** GitHub's mark, in the current text colour (black on light, white on dark, as GitHub asks). */
export function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor" className={cn("size-[18px] shrink-0", className)}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const MARKS: Record<OAuthProvider, (p: { className?: string }) => React.ReactElement> = { google: GoogleMark, github: GithubMark };

export type OAuthButtonsProps = {
  /** The providers, in order. */
  providers?: OAuthProvider[];
  /** Called with the provider pressed; usually redirects. Answer `{ error }` to show a message. */
  onProvider?: (provider: OAuthProvider) => Promise<AuthResult> | AuthResult;
  /** Providers shown but not available yet (or all of them with true). */
  soon?: OAuthProvider[] | boolean;
  /** Side by side (short labels) or one under the other (« Continuer avec Google »). */
  layout?: "row" | "stack";
  /** The « ou » rule under the buttons. */
  divider?: boolean;
  /** Another action is running: the buttons wait. */
  disabled?: boolean;
  locale?: AuthLocale;
  className?: string;
};

export function OAuthButtons({ providers = ["google", "github"], onProvider, soon = false, layout = "row", divider = true, disabled = false, locale = "fr", className }: OAuthButtonsProps) {
  const t = authCopy(locale);
  const [pending, setPending] = React.useState<OAuthProvider | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const errorId = React.useId();

  const press = async (provider: OAuthProvider) => {
    if (pending) return;
    setError(null);
    setPending(provider);
    const message = await runAuth(onProvider && (() => onProvider(provider)), t.errors.generic);
    setPending(null);
    if (message) setError(message);
  };

  return (
    <div className={cn("grid gap-5", className)} data-slot="oauth-buttons">
      <div className={cn("grid gap-2.5", layout === "row" && providers.length > 1 && "sm:grid-cols-2")}>
        {providers.map((p) => {
          const Mark = MARKS[p];
          const later = soon === true || (Array.isArray(soon) && soon.includes(p));
          const label = layout === "stack" ? t.continueWith(NAMES[p]) : NAMES[p];
          return (
            <Button
              key={p}
              type="button"
              variant="soft"
              size="md"
              loading={pending === p}
              loadingLabel={t.continueWith(NAMES[p])}
              disabled={disabled || (pending !== null && pending !== p)}
              aria-disabled={later || undefined}
              aria-label={later ? `${t.continueWith(NAMES[p])}, ${t.soon.toLowerCase()}` : layout === "row" ? t.continueWith(NAMES[p]) : undefined}
              aria-describedby={error ? errorId : undefined}
              title={later ? t.soon : undefined}
              onClick={later ? undefined : () => void press(p)}
              className="w-full"
            >
              <Mark />
              <span>{label}</span>
              {later && <AuthIcon.Lock className="size-3.5 text-muted-foreground" />}
            </Button>
          );
        })}
      </div>
      <FormError id={errorId} message={error} />
      {divider && <AuthDivider label={t.or} />}
    </div>
  );
}
