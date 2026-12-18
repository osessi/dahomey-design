"use client";

/**
 * Tableau groupé demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphSheet } from "@/registry/dahomey/mdxcn/graph-sheet/graph-sheet";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphSheet title="PROPOSITION">
        <h3>Périmètre</h3>
        <table>
          <thead>
            <tr>
              <th>Sujet</th>
              <th>Responsable</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Copie des fichiers</td>
              <td>aïcha</td>
              <td>fait</td>
            </tr>
            <tr>
              <td>Aperçus de la doc</td>
              <td>koffi</td>
              <td>en cours</td>
            </tr>
          </tbody>
        </table>
        <h3>Hors périmètre</h3>
        <table>
          <thead>
            <tr>
              <th>Sujet</th>
              <th>Responsable</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Paquet npm</td>
              <td>—</td>
              <td>plus tard</td>
            </tr>
            <tr>
              <td>Kit de maquettes</td>
              <td>—</td>
              <td>plus tard</td>
            </tr>
          </tbody>
        </table>
      </GraphSheet>
    </div>
  );
}
