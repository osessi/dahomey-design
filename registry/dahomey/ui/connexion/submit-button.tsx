"use client";

/*
 * The one primary action of an authentication form, full width. While the form is being
 * sent it shows the loader in place of its label, keeps its width and its focus, says
 * aria-busy and ignores further clicks. `pending` drives it, or, inside a form with a server
 * action, React's own form status.
 */
import * as React from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/dahomey/button";
import { cn } from "@/lib/utils";
import { authCopy, type AuthLocale } from "./auth-core";

export type SubmitButtonProps = Omit<React.ComponentProps<typeof Button>, "type" | "loading"> & {
  /** Sending in progress; when left out, the status of the surrounding form action. */
  pending?: boolean;
  /** Accessible name of the loader (« Envoi en cours » by default). */
  loadingLabel?: string;
  locale?: AuthLocale;
};

export function SubmitButton({ pending, loadingLabel, locale = "fr", className, size = "lg", children, ...props }: SubmitButtonProps) {
  const status = useFormStatus();
  const busy = pending ?? status.pending;
  return (
    <Button type="submit" size={size} loading={busy} loadingLabel={loadingLabel ?? authCopy(locale).loading} className={cn("w-full", className)} {...props}>
      {children}
    </Button>
  );
}
