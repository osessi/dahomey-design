"use client";

/**
 * Matrice de fonctionnalités demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphCompare } from "@/registry/dahomey/mdxcn/graph-compare/graph-compare";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphCompare accent="Atelier" title="FORMULES">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Solo</th>
              <th>Atelier</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Registre</td>
              <td>yes</td>
              <td>yes</td>
            </tr>
            <tr>
              <td>Choix de l'accent</td>
              <td>yes</td>
              <td>yes</td>
            </tr>
            <tr>
              <td>Code privé</td>
              <td>no</td>
              <td>yes</td>
            </tr>
            <tr>
              <td>Prix</td>
              <td>0 €</td>
              <td>24 €</td>
            </tr>
          </tbody>
        </table>
      </GraphCompare>
    </div>
  );
}
