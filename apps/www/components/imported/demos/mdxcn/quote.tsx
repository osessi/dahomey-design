"use client";

/**
 * Citation en exergue ASCII demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Quote } from "@/registry/dahomey/mdxcn/quote/quote";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Quote by="Aïcha Bello" source="Carnet d'atelier">
        <p>Mille voix à peine audibles qui chantent toutes juste.</p>
      </Quote>
    </div>
  );
}
