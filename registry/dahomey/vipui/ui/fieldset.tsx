/**
 * Fieldset, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { FieldsetHTMLAttributes, HTMLAttributes } from "react";
import { cn } from "./utils";

export function Fieldset({
  className,
  ...props
}: FieldsetHTMLAttributes<HTMLFieldSetElement>) {
  return (
    <fieldset
      {...props}
      data-slot="fieldset"
      className={cn(
        "min-w-0 rounded-xl bg-card p-4 ring-1 ring-border/70 disabled:opacity-60",
        className,
      )}
    />
  );
}

export function FieldsetLegend({
  className,
  ...props
}: HTMLAttributes<HTMLLegendElement>) {
  return (
    <legend
      {...props}
      data-slot="fieldset-legend"
      className={cn(
        "float-left mb-1 w-full text-sm font-semibold text-foreground wrap-anywhere [&+*]:clear-both",
        className,
      )}
    />
  );
}

export function FieldsetDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      {...props}
      data-slot="fieldset-description"
      className={cn(
        "text-xs leading-5 text-muted-foreground wrap-anywhere",
        className,
      )}
    />
  );
}
