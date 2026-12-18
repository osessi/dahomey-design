"use client";

/**
 * Fiche de décision demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Decision } from "@/registry/dahomey/mdxcn/decision/decision";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Decision date="12 mars" status="adoptée" title="BASE DE DONNÉES">
        <ul>
          <li>
            <strong>Postgres</strong> : sans surprise, et déjà en service
          </li>
          <li>
            <em>Base documentaire</em> : pas de jointures fiables
          </li>
          <li>SQLite : très bien jusqu'au deuxième rédacteur</li>
        </ul>
        <p>À revoir au-delà de 2 000 écritures par seconde.</p>
      </Decision>
    </div>
  );
}
