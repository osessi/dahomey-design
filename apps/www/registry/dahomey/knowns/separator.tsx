/**
 * Separator, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** @registry name="separator" type="ui" title="Separator" description="Thin divider." */
import { cn } from "./lib/utils";

/** Thin divider. Decorative by default; pass `decorative={false}` for a semantic separator. */
export function Separator({ orientation = "horizontal", decorative = true, className }: { orientation?: "horizontal" | "vertical"; decorative?: boolean; className?: string }) {
  return (
    <div
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      className={cn("flex-none bg-border", orientation === "horizontal" ? "h-px w-full" : "w-px self-stretch", className)}
    />
  );
}
