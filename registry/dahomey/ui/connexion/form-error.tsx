"use client";

/*
 * The message a form shows when sending failed: what happened, in one or two short lines,
 * in the destructive colour with an icon, right above the action. No box, no tint: the
 * words carry it. Announced to screen readers the moment it appears (role="alert").
 */
import * as React from "react";
import { cn } from "@/lib/utils";
import { AuthIcon } from "./auth-core";

export type FormErrorProps = {
  /** The message; nothing is rendered without one. */
  message?: React.ReactNode;
  /** An optional first line in bold (« Connexion impossible »). */
  title?: React.ReactNode;
  id?: string;
  className?: string;
};

export function FormError({ message, title, id, className }: FormErrorProps) {
  if (!message) return null;
  return (
    <div
      id={id}
      role="alert"
      data-slot="form-error"
      className={cn("flex items-start gap-2 text-[13px] leading-snug text-[color-mix(in_srgb,var(--destructive)_80%,var(--foreground))]", className)}
    >
      <AuthIcon.Alert className="mt-px" />
      <p className="min-w-0">
        {title && <span className="block font-semibold">{title}</span>}
        <span>{message}</span>
      </p>
    </div>
  );
}
