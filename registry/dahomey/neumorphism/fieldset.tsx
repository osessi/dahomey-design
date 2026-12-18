"use client";

/**
 * Fieldset, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Fieldset as Primitive } from "@base-ui/react/fieldset";
import { mergeClassName } from "./lib/utils";

function Fieldset({ className, ...props }: Primitive.Root.Props) {
  return <Primitive.Root data-slot="fieldset" className={mergeClassName<Primitive.Root.State>("grid min-w-0 gap-5 rounded-[var(--neu-radius-surface)] border border-[color:var(--border)] bg-transparent p-5", className)} {...props} />;
}
function FieldsetLegend({ className, ...props }: Primitive.Legend.Props) {
  return <Primitive.Legend data-slot="fieldset-legend" className={mergeClassName<Primitive.Legend.State>("px-2 text-sm font-semibold tracking-tight text-[var(--foreground)]", className)} {...props} />;
}
export { Fieldset, FieldsetLegend };
