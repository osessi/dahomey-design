"use client";

/**
 * Switch, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** @registry name="switch" type="ui" title="Switch" description="On/off toggle with role=switch." */

import { cva } from "class-variance-authority";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn, focusRing } from "./lib/utils";

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  /** Submitted with the form when on, like a checkbox. Off submits nothing. */
  name?: string;
  /** The value submitted when on. Default "on". */
  value?: string;
  /** The form cannot submit while the switch is off. */
  required?: boolean;
  /** The id of a form to join when the switch sits outside it. */
  form?: string;
}

/** The track as a cva map. The on state takes its colour from `--kn-accent` (default `--primary`). */
export const switchVariants = cva("relative inline-flex h-5 w-8.5 flex-none cursor-pointer items-center rounded-full p-0.5 transition-colors duration-(--kn-dur-fast) ease-(--kn-ease-out) disabled:cursor-not-allowed disabled:opacity-50", {
  variants: {
    on: {
      true: "bg-[color:var(--kn-accent,var(--primary))]",
      false: "bg-[color-mix(in_srgb,var(--foreground)_16%,transparent)]",
    },
  },
  defaultVariants: { on: false },
});

/**
 * On/off toggle (role="switch"). Controlled with `checked`, or uncontrolled with `defaultChecked`. Space toggles it and
 * Enter does not, as with a native checkbox. A hidden native checkbox carries `name`, `value`, `required` and `form`, so
 * the switch submits with its form and a form reset puts it back to `defaultChecked`.
 */
export function Switch({ checked, defaultChecked = false, onCheckedChange, label, disabled, id, className, name, value, required, form, ...aria }: SwitchProps) {
  const [own, setOwn] = useState(defaultChecked);
  const on = checked ?? own;
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const set = (next: boolean) => {
    if (checked === undefined) setOwn(next);
    onCheckedChange?.(next);
  };
  // The latest values for the reset listener, written after each commit.
  const latest = useRef({ on, defaultChecked, set });
  useEffect(() => {
    latest.current = { on, defaultChecked, set };
  });
  // A form reset puts the switch back to where it started.
  useEffect(() => {
    const f = input.current?.form;
    if (!f) return;
    const onReset = () => {
      const l = latest.current;
      if (l.on !== l.defaultChecked) l.set(l.defaultChecked);
      // The browser resets the native box after this event; line it up with the switch again.
      setTimeout(() => {
        if (input.current) input.current.checked = latest.current.on;
      });
    };
    f.addEventListener("reset", onReset);
    return () => f.removeEventListener("reset", onReset);
  }, [form]);
  const control = (
    <>
      <button
        ref={button}
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={aria["aria-label"]}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => set(!on)}
        // Enter belongs to the form (a native checkbox does not toggle on it); Space still toggles.
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        className={cn(switchVariants({ on }), focusRing)}
      >
        <span
          aria-hidden="true"
          className={cn(
            "size-4 rounded-full bg-surface-1 shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-[translate] duration-(--kn-dur) ease-(--kn-ease-inout)",
            on && "translate-x-3.5",
            on && "dark:bg-[var(--kn-accent-foreground,var(--primary-foreground))]",
          )}
        />
      </button>
      {/* Form value only: out of sight, out of the tab order and the accessibility tree. Validation focuses it, so focus moves on to the switch. */}
      <input
        ref={input}
        type="checkbox"
        aria-hidden="true"
        tabIndex={-1}
        name={name}
        value={value}
        required={required}
        form={form}
        disabled={disabled}
        checked={on}
        onChange={() => {}}
        onFocus={() => button.current?.focus()}
        className="pointer-events-none absolute size-px overflow-hidden opacity-0 [clip-path:inset(50%)]"
      />
    </>
  );
  if (!label) return <span className={cn("relative", className)}>{control}</span>;
  return (
    <label className={cn("relative inline-flex cursor-pointer items-center gap-2.5 text-[13.5px]", className)}>
      {control}
      <span>{label}</span>
    </label>
  );
}
