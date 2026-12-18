"use client";

/**
 * Tableau encadré demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphTable } from "@/registry/dahomey/mdxcn/graph-table/graph-table";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphTable title="CE QUE L'ÉTUDE A COÛTÉ">
        <table>
          <thead>
            <tr>
              <th>Équipe</th>
              <th>Pages</th>
              <th>Entretiens</th>
              <th>Durée</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Encres et papiers</td>
              <td>115</td>
              <td>12</td>
              <td>16 j</td>
            </tr>
            <tr>
              <td>Couleurs et repérage</td>
              <td>135</td>
              <td>16</td>
              <td>16 j</td>
            </tr>
            <tr>
              <td>Nommer les motifs</td>
              <td>186</td>
              <td>11</td>
              <td>18 j</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td>436</td>
              <td>39</td>
              <td>~50 j</td>
            </tr>
          </tfoot>
        </table>
      </GraphTable>
    </div>
  );
}
