"use client";

/**
 * Raccourcis clavier ASCII demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Keys } from "@/registry/dahomey/mdxcn/keys/keys";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Keys title="RACCOURCIS">
        <ul>
          <li>
            <strong>⌘K: chercher dans la documentation</strong>
          </li>
          <li>⌘⇧C: copier la page en Markdown</li>
          <li>Ctrl+Shift+P: palette de commandes</li>
          <li>G D: aller à la documentation</li>
          <li>Échap: fermer</li>
        </ul>
      </Keys>
    </div>
  );
}
