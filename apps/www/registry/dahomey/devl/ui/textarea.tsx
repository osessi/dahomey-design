/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type * as React from "react";
import { cn } from "@/lib/utils";
import { FIELD } from "./input";

export type TextareaProps = React.ComponentProps<"textarea"> & { unstyled?: boolean; size?: "sm" | "default" | "lg" };

export function Textarea({ className, unstyled = false, size, ...props }: TextareaProps) {
  void size;
  return <textarea data-slot="textarea" className={cn(!unstyled && FIELD, !unstyled && "min-h-16 px-3 py-2 leading-relaxed", className)} {...props} />;
}
