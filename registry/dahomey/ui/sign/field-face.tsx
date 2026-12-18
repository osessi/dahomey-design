/*
 * How a field looks on the page, shared by the field editor and the signing flow:
 * a tint of its recipient's colour on the paper, its icon and its name.
 */
import * as React from "react";
import { cn } from "@/lib/utils";
import { FIELD_LABELS, type FieldKind } from "./sign-core";
import { SignIcon, type SignIconName } from "./sign-icons";

export const FIELD_ICONS: Record<FieldKind, SignIconName> = {
  signature: "signature",
  initials: "initials",
  date: "date",
  text: "text",
  checkbox: "checkbox",
};

/** Paper-side colours of a recipient tone: fill, ink and edge. */
export function fieldColors(tone: string) {
  return {
    "--field-tone": tone,
    "--field-fill": `color-mix(in srgb, ${tone} 14%, #ffffff)`,
    "--field-fill-strong": `color-mix(in srgb, ${tone} 24%, #ffffff)`,
    "--field-ink": `color-mix(in srgb, ${tone} 62%, #16181d)`,
    "--field-edge": `color-mix(in srgb, ${tone} 48%, transparent)`,
  } as React.CSSProperties;
}

/** Icon and label, shrinking to the icon alone in small fields. */
export function FieldFace({ kind, label, compact, className }: { kind: FieldKind; label?: string; compact?: boolean; className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-center justify-center gap-1.5 overflow-hidden px-1.5 text-[11px] leading-none font-medium text-(--field-ink)", className)}>
      <SignIcon name={FIELD_ICONS[kind]} className="size-3.5" />
      {!compact && <span className="truncate">{label || FIELD_LABELS[kind]}</span>}
    </span>
  );
}
