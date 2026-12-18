"use client";

/**
 * Session de terminal demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Terminal } from "@/registry/dahomey/mdxcn/terminal/terminal";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Terminal title="TERMINAL">
        {`$ pnpm dlx shadcn@latest add @dahomey/mdx-callout
      ✓ components/dahomey/mdxcn/callout/callout.tsx
      ✓ components/dahomey/mdxcn/graph-frame/graph-frame.tsx
        2 fichiers écrits, 0 conflit`}
      </Terminal>
    </div>
  );
}
