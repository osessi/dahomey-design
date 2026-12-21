"use client";

/*
 * A one-time code, one cell per character, on a single real input laid over the cells: paste,
 * SMS and e-mail autofill (autocomplete="one-time-code"), the keyboard and screen readers all
 * meet one ordinary field. The cell under the caret is framed; a full code calls onComplete.
 *
 * The technique of one transparent input over the cells follows input-otp by Guilherme Rodz
 * (MIT); this component is written anew, without the dependency.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export type CodeInputProps = {
  /** Number of characters. */
  length?: number;
  /** Digits only, or letters and digits (shown in capitals). */
  mode?: "numeric" | "alphanumeric";
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called once the last character is typed or pasted. */
  onComplete?: (value: string) => void;
  /** Split the cells into groups with a dash between them (3 for « 123-456 »). */
  group?: number;
  disabled?: boolean;
  /** Frames the cells in the destructive colour. */
  invalid?: boolean;
  autoFocus?: boolean;
  /** The accessible name (or use aria-labelledby). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  id?: string;
  name?: string;
  ref?: React.Ref<HTMLInputElement>;
  className?: string;
};

/** Keeps the characters a code may contain, up to its length. */
export function cleanCode(raw: string, length: number, mode: "numeric" | "alphanumeric" = "numeric"): string {
  const kept = mode === "numeric" ? raw.replace(/\D/g, "") : raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return kept.slice(0, length);
}

export function CodeInput({
  length = 6,
  mode = "numeric",
  value,
  defaultValue = "",
  onChange,
  onComplete,
  group,
  disabled,
  invalid,
  autoFocus,
  id,
  name,
  ref,
  className,
  ...aria
}: CodeInputProps) {
  const [own, setOwn] = React.useState(() => cleanCode(defaultValue, length, mode));
  const code = value !== undefined ? cleanCode(value, length, mode) : own;
  const [focused, setFocused] = React.useState(false);
  const active = Math.min(code.length, length - 1);

  const update = (raw: string) => {
    const next = cleanCode(raw, length, mode);
    if (next === code) return;
    if (value === undefined) setOwn(next);
    onChange?.(next);
    if (next.length === length) onComplete?.(next);
  };

  // The caret always sits at the end: the cells read left to right, like the code.
  const toEnd = (e: React.SyntheticEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    const end = el.value.length;
    if (el.selectionStart !== end || el.selectionEnd !== end) el.setSelectionRange(end, end);
  };

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < length; i++) {
    if (group && i > 0 && i % group === 0)
      cells.push(
        <span key={`sep-${i}`} aria-hidden="true" className="h-px w-2.5 shrink-0 bg-[color-mix(in_srgb,var(--foreground)_35%,transparent)]" />,
      );
    const char = code[i];
    const isActive = focused && i === active && !disabled;
    cells.push(
      <span
        key={i}
        data-slot="code-cell"
        data-active={isActive || undefined}
        data-filled={char ? true : undefined}
        className={cn(
          "relative grid h-12 min-w-0 flex-1 basis-0 place-items-center rounded-md bg-input/70 font-mono text-lg text-foreground tabular-nums transition-[box-shadow,background-color] duration-150 motion-reduce:transition-none sm:max-w-12",
          isActive && "bg-input/70 inset-ring-1 inset-ring-ring ring-3 ring-ring/20",
          invalid && "inset-ring-1 inset-ring-destructive",
          invalid && isActive && "ring-destructive/20",
        )}
      >
        {char ?? ""}
        {isActive && !char && <span aria-hidden="true" className="h-5 w-px bg-foreground motion-safe:animate-pulse" />}
      </span>,
    );
  }

  return (
    <div className={cn("relative flex w-full max-w-[22rem] items-center gap-2", disabled && "opacity-50", className)} data-slot="code-input">
      {cells}
      <input
        ref={ref}
        id={id}
        name={name}
        value={code}
        onChange={(e) => update(e.target.value)}
        onFocus={(e) => {
          setFocused(true);
          toEnd(e);
        }}
        onBlur={() => setFocused(false)}
        onSelect={toEnd}
        onPaste={(e) => {
          // A pasted « 123 456 » or « Code : 123456 » keeps only the code.
          e.preventDefault();
          update(e.clipboardData.getData("text"));
        }}
        disabled={disabled}
        autoFocus={autoFocus}
        inputMode={mode === "numeric" ? "numeric" : "text"}
        autoComplete="one-time-code"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        pattern={mode === "numeric" ? `\\d{${length}}` : `[A-Za-z0-9]{${length}}`}
        maxLength={length}
        aria-invalid={invalid || undefined}
        className="absolute inset-0 size-full cursor-text appearance-none bg-transparent text-transparent caret-transparent opacity-0 outline-none selection:bg-transparent disabled:cursor-not-allowed"
        {...aria}
      />
    </div>
  );
}
