"use client";

/*
 * A password field with its label, a button to see what was typed, and, for a new password,
 * a strength meter and the rules it meets as you type. The meter and the rules are read out
 * politely (aria-live) once typing pauses, not at every key.
 */
import * as React from "react";
import { Button } from "@/components/dahomey/button";
import { Input } from "@/components/dahomey/input";
import { Label } from "@/components/dahomey/label";
import { cn } from "@/lib/utils";
import { AuthIcon, FieldMessage, authCopy, passwordRules, passwordScore, type AuthLocale } from "./auth-core";

export type PasswordFieldProps = Omit<React.ComponentProps<"input">, "type" | "size"> & {
  /** The label (« Mot de passe » by default). */
  label?: React.ReactNode;
  /** A message under the field; the field turns red and points to it. */
  error?: string | null;
  /** A quiet line under the field when there is no error. */
  hint?: React.ReactNode;
  /** Something on the label's line, at the end: a « forgotten? » link for instance. */
  aside?: React.ReactNode;
  /** Show the four-step strength meter (for a new password). */
  strength?: boolean;
  /** Show the rules the password meets (for a new password). */
  rules?: boolean;
  /** The minimum length the meter and the rules expect. */
  minLength?: number;
  locale?: AuthLocale;
  /** Classes of the wrapper (the input takes className). */
  containerClassName?: string;
};

const SEGMENT: Record<number, string> = {
  1: "bg-destructive",
  2: "bg-[color-mix(in_srgb,var(--foreground)_55%,transparent)]",
  3: "bg-primary",
  4: "bg-primary",
};

export function PasswordField({
  label,
  error,
  hint,
  aside,
  strength = false,
  rules = false,
  minLength = 8,
  locale = "fr",
  id,
  className,
  containerClassName,
  value,
  defaultValue,
  onChange,
  autoComplete,
  disabled,
  ...props
}: PasswordFieldProps) {
  const t = authCopy(locale);
  const auto = React.useId();
  const inputId = id ?? `pw-${auto}`;
  const messageId = `${inputId}-message`;
  const meterId = `${inputId}-meter`;
  const [shown, setShown] = React.useState(false);
  const [own, setOwn] = React.useState(String(defaultValue ?? ""));
  const current = value !== undefined ? String(value) : own;
  const score = passwordScore(current, minLength);
  const met = passwordRules(current, minLength);
  // The spoken summary waits for a pause in typing.
  const [spoken, setSpoken] = React.useState("");
  React.useEffect(() => {
    if (!strength || !current) return;
    const id = setTimeout(() => setSpoken(`${t.strength} : ${t.strengthLabels[score]}`), 700);
    return () => clearTimeout(id);
  }, [strength, current, score, t]);

  const describedBy = [error || hint ? messageId : null, strength || rules ? meterId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("grid gap-1.5", containerClassName)} data-slot="password-field">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={inputId}>{label ?? t.password}</Label>
        {aside}
      </div>
      <div className="relative">
        <Input
          id={inputId}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete ?? (strength || rules ? "new-password" : "current-password")}
          spellCheck={false}
          autoCapitalize="none"
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          onChange={(e) => {
            if (value === undefined) setOwn(e.target.value);
            onChange?.(e);
          }}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn("pe-11", className)}
          {...props}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={shown ? t.hide : t.show}
          aria-pressed={shown}
          aria-controls={inputId}
          disabled={disabled}
          onClick={() => setShown((v) => !v)}
          className="absolute end-1 top-1 text-muted-foreground hover:text-foreground"
        >
          {shown ? <AuthIcon.EyeOff /> : <AuthIcon.Eye />}
        </Button>
      </div>
      {(strength || rules) && (
        <div id={meterId} className="grid gap-2 pt-0.5">
          {strength && (
            <div className="flex items-center gap-3">
              <div className="flex flex-1 gap-1" aria-hidden="true">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={cn("h-1 flex-1 rounded-full bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] transition-colors duration-200 motion-reduce:transition-none", current && i <= score && SEGMENT[score])}
                  />
                ))}
              </div>
              <span className="min-w-[4.5rem] text-end text-[12px] text-muted-foreground" data-testid="password-strength">
                {current ? t.strengthLabels[score] : ""}
              </span>
              <span className="sr-only" aria-live="polite">
                {spoken}
              </span>
            </div>
          )}
          {rules && (
            <ul className="grid gap-1 text-[12px] sm:grid-cols-2" aria-label={t.rulesTitle}>
              {(
                [
                  ["length", t.rules.length(minLength)],
                  ["cases", t.rules.cases],
                  ["digit", t.rules.digit],
                  ["symbol", t.rules.symbol],
                ] as const
              ).map(([key, text]) => (
                <li key={key} data-met={met[key] || undefined} className={cn("flex items-center gap-2", met[key] ? "text-foreground" : "text-muted-foreground")}>
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 shrink-0 rounded-full transition-colors motion-reduce:transition-none", met[key] ? "bg-primary" : "bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]")}
                  />
                  {text}
                  <span className="sr-only">{met[key] ? (locale === "en" ? " (met)" : " (respecté)") : locale === "en" ? " (missing)" : " (manquant)"}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <FieldMessage id={messageId} tone={error ? "error" : "hint"}>
        {error || hint}
      </FieldMessage>
    </div>
  );
}
