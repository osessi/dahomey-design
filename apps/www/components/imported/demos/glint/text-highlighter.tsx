"use client";

/**
 * Text Highlighter demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextHighlighter } from "@/registry/dahomey/glint/text-highlighter";

export default function Demo(p: Record<string, unknown>) {
  const delay = Number(p.delay ?? 0);
  const key = JSON.stringify(p);
  return (
    <p key={key} className="max-w-2xl px-6 text-3xl leading-snug font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-tight">
      The best products feel <TextHighlighter {...p}>effortless</TextHighlighter>, but behind them is{" "}
      <TextHighlighter {...p} color="var(--brand-3)" delay={delay + 700}>
        relentless craft
      </TextHighlighter>{" "}
      and a lot of{" "}
      <TextHighlighter {...p} color="var(--brand-2)" delay={delay + 1400}>
        deleted code
      </TextHighlighter>
      .
    </p>
  );
}
