/*
 * A one-time code, one cell per character, on a single real <input> laid transparent over
 * the cells: paste, the SMS autofill (`one-time-code`) and screen readers all meet one field.
 * A typed character pops in with a small spring, the focus frame glides from cell to cell,
 * the caret blinks in the empty cell, a wrong code shakes the row once. Nothing moves under
 * reduced motion.
 *
 * The single input over the cells is the technique of input-otp (MIT, © 2023 Guilherme Rodz)
 * and of the shadcn/ui input-otp examples (MIT, © 2023 shadcn); no code of theirs is copied.
 */
"use client";

import { AnimatePresence, LayoutGroup, motion, useAnimationControls, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { otpGroups, sanitizeOtp, type OtpMode } from "@/components/dahomey/app/app-core";
import { useControllableState } from "@/components/dahomey/app/app-ui";

export type OtpInputProps = {
  /** The field's accessible name (« Code reçu par SMS »). */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once the last character is typed or pasted. */
  onComplete?: (value: string) => void;
  /** Number of characters. */
  length?: number;
  /** A dash after each group of this many cells; 0 for none. */
  group?: number;
  /** Digits only, or letters and digits (kept in lower case). */
  mode?: OtpMode;
  /** The code was refused: red frame, one shake. */
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  name?: string;
  id?: string;
  /** Ids of the elements that describe the field (a hint, an error). */
  describedBy?: string;
  className?: string;
};

export function OtpInput({
  label,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  length = 6,
  group = 3,
  mode = "numeric",
  invalid = false,
  disabled = false,
  autoFocus,
  name,
  id,
  describedBy,
  className,
}: OtpInputProps) {
  const layout = React.useId();
  const reduced = useReducedMotion() === true;
  const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange);
  const [focused, setFocused] = React.useState(false);
  const shake = useAnimationControls();
  const active = Math.min(value.length, length - 1);

  React.useEffect(() => {
    if (!invalid || reduced) return;
    void shake.start({ x: [0, -7, 6, -4, 3, 0], transition: { duration: 0.38, ease: "easeOut" } });
  }, [invalid, reduced, shake]);

  return (
    <LayoutGroup id={layout}>
      <motion.div animate={shake} className={cn("relative inline-flex items-center gap-2 sm:gap-3", disabled && "opacity-50", className)} data-slot="otp-input">
        <input
          id={id}
          name={name}
          aria-label={label}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          value={value}
          disabled={disabled}
          // The caller asks for it explicitly, on a screen that is only this field.
          autoFocus={autoFocus}
          autoComplete="one-time-code"
          inputMode={mode === "numeric" ? "numeric" : "text"}
          pattern={mode === "numeric" ? "[0-9]*" : undefined}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          // No maxLength: a pasted « 482 615 » must arrive whole before it is cleaned to six digits.
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            const next = sanitizeOtp(e.target.value, mode, length);
            setValue(next);
            if (next.length === length && next !== value) onComplete?.(next);
          }}
          // The caret stays at the end: deleting and typing always happen at the end of the code.
          onSelect={(e) => {
            const el = e.currentTarget;
            el.setSelectionRange(el.value.length, el.value.length);
          }}
          className="absolute inset-0 z-10 h-full w-full cursor-text bg-transparent text-transparent caret-transparent opacity-0 outline-none disabled:cursor-not-allowed"
        />
        {otpGroups(length, group || length).map((cells, g) => (
          <div key={cells[0]} className="flex items-center gap-1.5 sm:gap-2" aria-hidden="true">
            {g > 0 && <span className="me-1 h-px w-2.5 rounded-full bg-surface-3 sm:me-1.5" />}
            {cells.map((index) => {
              const char = value[index] ?? null;
              const isActive = focused && index === active;
              return (
                <div
                  key={index}
                  className={cn(
                    "relative grid h-12 w-10 place-items-center rounded-lg bg-input/60 text-foreground transition-colors duration-150 sm:h-14 sm:w-12",
                    char !== null && "bg-input",
                    invalid && "bg-[color-mix(in_oklab,var(--destructive)_14%,transparent)]",
                  )}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {char !== null && (
                      <motion.span
                        key={char + index}
                        initial={reduced ? false : { opacity: 0, scale: 0.6, y: 4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.7, y: -4, transition: { duration: 0.1 } }}
                        transition={{ type: "spring", stiffness: 520, damping: 26 }}
                        className="absolute font-mono text-xl font-semibold tabular-nums"
                      >
                        {char}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && (
                    <motion.span
                      layoutId="otp-active"
                      className={cn("pointer-events-none absolute -inset-px rounded-lg inset-ring-[1.5px] ring-[3px]", invalid ? "inset-ring-destructive ring-destructive/20" : "inset-ring-ring ring-ring/20")}
                      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 640, damping: 42, mass: 0.6 }}
                    />
                  )}
                  {isActive && char === null && (
                    <motion.span
                      className="pointer-events-none absolute h-6 w-px bg-foreground"
                      animate={reduced ? { opacity: 1 } : { opacity: [1, 1, 0, 0] }}
                      transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, times: [0, 0.5, 0.5, 1] }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </motion.div>
    </LayoutGroup>
  );
}
