"use client";

/**
 * Matrice de confusion demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphMatrix } from "@/registry/dahomey/mdxcn/graph-matrix/graph-matrix";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphMatrix accent="Pos" title="DÉTECTION">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Pos</th>
              <th>Nég</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Pos</td>
              <td>41</td>
              <td>3</td>
            </tr>
            <tr>
              <td>Nég</td>
              <td>2</td>
              <td>54</td>
            </tr>
          </tbody>
        </table>
      </GraphMatrix>
    </div>
  );
}
