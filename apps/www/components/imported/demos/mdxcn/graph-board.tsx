"use client";

/**
 * Tableau de colonnes demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphBoard } from "@/registry/dahomey/mdxcn/graph-board/graph-board";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphBoard title="FEUILLE DE ROUTE">
        <h3>Livré</h3>
        <ul>
          <li>Encadrés, étapes, terminal</li>
          <li>Adaptateur Markdown</li>
        </ul>
        <h3>En cours</h3>
        <ul>
          <li>
            <strong>Enfants pour chaque graphique</strong>
          </li>
          <li>Tableau et notes : cette version</li>
        </ul>
        <h3>Plus tard</h3>
        <ul>
          <li>
            <em>Kit de maquettes</em>
          </li>
          <li>
            <em>Version mobile</em> : si on la demande deux fois
          </li>
        </ul>
      </GraphBoard>
    </div>
  );
}
