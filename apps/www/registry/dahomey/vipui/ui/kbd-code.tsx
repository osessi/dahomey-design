/**
 * Kbd Code, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ComponentProps } from "react";
import { cn } from "./utils";

export const kbdStyles =
  "inline-flex min-h-5 min-w-5 shrink-0 items-center justify-center gap-1 rounded-sm border border-border bg-muted px-1.5 font-mono text-xs font-medium whitespace-nowrap text-foreground  [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3";

export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd data-slot="kbd" className={cn(kbdStyles, className)} {...props} />
  );
}

export function KbdGroup({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn(
        "inline-flex max-w-full shrink-0 flex-wrap items-center gap-1 font-sans whitespace-nowrap",
        className,
      )}
      {...props}
    />
  );
}

export function InlineCode({ className, ...props }: ComponentProps<"code">) {
  return (
    <code
      data-slot="inline-code"
      className={cn(
        "rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground wrap-anywhere box-decoration-clone",
        className,
      )}
      {...props}
    />
  );
}
