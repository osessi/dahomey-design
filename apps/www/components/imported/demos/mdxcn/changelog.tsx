"use client";

/**
 * Notes de version ASCII demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Changelog } from "@/registry/dahomey/mdxcn/changelog/changelog";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Changelog date="12 mars" version="1.2.0">
        <ul>
          <li>added: encadrés, citations, étapes, terminal, journal des versions</li>
          <li>changed: les graphiques lisent aussi les enfants Markdown</li>
          <li>fixed: le trait de la frise sous Safari</li>
          <li>removed: l'ancienne propriété d'accent</li>
        </ul>
      </Changelog>
    </div>
  );
}
