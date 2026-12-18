"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import type * as React from "react";
import { cn } from "@/lib/utils";

export type ComposerValue = string[];

export function getComposerText(value: ComposerValue): string {
  return value.join("");
}

type Ctx = { value: ComposerValue; setValue: (v: ComposerValue) => void; submit: () => void; disabled: boolean };
const ComposerContext = createContext<Ctx | null>(null);
const useComposer = () => {
  const ctx = useContext(ComposerContext);
  if (!ctx) throw new Error("Composer parts must be inside <Composer>");
  return ctx;
};

export type ComposerProps = Omit<React.ComponentProps<"form">, "onSubmit" | "value"> & {
  value: ComposerValue;
  onValueChange: (value: ComposerValue) => void;
  onSubmit?: (value: ComposerValue) => void;
  submitDisabled?: boolean;
  children?: ReactNode;
};

export function Composer({ className, value, onValueChange, onSubmit, submitDisabled = false, children, ...props }: ComposerProps) {
  const submit = () => {
    if (submitDisabled || !getComposerText(value).trim()) return;
    onSubmit?.(value);
  };
  return (
    <ComposerContext.Provider value={{ value, setValue: onValueChange, submit, disabled: submitDisabled }}>
      <form
        data-slot="composer"
        className={cn("flex w-full flex-col rounded-xl bg-input/70 transition-[background-color,box-shadow] duration-150 has-focus-visible:inset-ring-1 has-focus-visible:inset-ring-ring motion-reduce:transition-none", className)}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        {...props}
      >
        {children}
      </form>
    </ComposerContext.Provider>
  );
}

export function ComposerInput({ className, ...props }: Omit<React.ComponentProps<"textarea">, "value" | "onChange">) {
  const { value, setValue, submit } = useComposer();
  const ref = useRef<HTMLTextAreaElement>(null);
  const text = getComposerText(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [text]);
  return (
    <textarea
      ref={ref}
      data-slot="composer-input"
      rows={1}
      value={text}
      onChange={(e) => setValue(e.target.value ? [e.target.value] : [])}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault();
          submit();
        }
      }}
      className={cn("min-h-11 w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-sm text-foreground outline-none placeholder:text-muted-foreground", className)}
      {...props}
    />
  );
}

export function ComposerActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="composer-actions" className={cn("flex items-center gap-1 px-2 pb-2", className)} {...props} />;
}

export function ComposerActionGroup({ className, align = "start", ...props }: React.ComponentProps<"div"> & { align?: "start" | "end" }) {
  return <div data-slot="composer-action-group" className={cn("flex items-center gap-1", align === "end" && "ms-auto", className)} {...props} />;
}

export function ComposerSubmit({ className, disabled, ...props }: React.ComponentProps<"button">) {
  const { value, disabled: busy } = useComposer();
  return <button type="submit" data-slot="composer-submit" disabled={disabled || busy || !getComposerText(value).trim()} className={className} {...props} />;
}
