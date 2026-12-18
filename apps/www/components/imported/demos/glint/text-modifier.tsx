"use client";

/**
 * Text Modifier demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextModifier, type TextModifierAction } from "@/registry/dahomey/glint/text-modifier";

const row: [TextModifierAction, string, string][] = [
  ["underline", "underline", "var(--brand-3)"],
  ["box", "box", "var(--brand-3)"],
  ["strike", "strike", "var(--brand-2)"],
  ["cross", "cross", "var(--primary)"],
];

export default function Demo(p: Record<string, unknown>) {
  const delay = Number(p.delay ?? 0);
  return (
    <div key={JSON.stringify(p)} className="flex flex-col items-center gap-14 px-6 text-center">
      <p className="text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
        Make your point <TextModifier {...p}>impossible</TextModifier> to miss.
      </p>
      <div className="flex flex-wrap justify-center gap-x-10 gap-y-6 text-xl font-medium text-muted-foreground">
        {row.map(([action, label, color], i) => (
          <TextModifier key={action} {...p} action={action} color={color} delay={delay + 900 + i * 350}>
            {label}
          </TextModifier>
        ))}
      </div>
    </div>
  );
}
