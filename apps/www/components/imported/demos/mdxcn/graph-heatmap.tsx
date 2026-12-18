"use client";

/**
 * Carte de chaleur ASCII demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphHeatmap } from "@/registry/dahomey/mdxcn/graph-heatmap/graph-heatmap";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphHeatmap palette="duo" title="DÉPLOIEMENTS">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>0</th>
              <th>4</th>
              <th>8</th>
              <th>12</th>
              <th>16</th>
              <th>20</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Lun</td>
              <td>0</td>
              <td>1</td>
              <td>4</td>
              <td>8</td>
              <td>6</td>
              <td>1</td>
            </tr>
            <tr>
              <td>Mar</td>
              <td>0</td>
              <td>0</td>
              <td>5</td>
              <td>9</td>
              <td>4</td>
              <td>2</td>
            </tr>
            <tr>
              <td>Mer</td>
              <td>1</td>
              <td>0</td>
              <td>6</td>
              <td>12</td>
              <td>5</td>
              <td>1</td>
            </tr>
            <tr>
              <td>Jeu</td>
              <td>0</td>
              <td>2</td>
              <td>4</td>
              <td>7</td>
              <td>8</td>
              <td>3</td>
            </tr>
            <tr>
              <td>Ven</td>
              <td>0</td>
              <td>1</td>
              <td>3</td>
              <td>5</td>
              <td>2</td>
              <td>0</td>
            </tr>
            <tr>
              <td>Sam</td>
              <td>0</td>
              <td>0</td>
              <td>1</td>
              <td>0</td>
              <td>0</td>
              <td>0</td>
            </tr>
            <tr>
              <td>Dim</td>
              <td>0</td>
              <td>0</td>
              <td>0</td>
              <td>1</td>
              <td>0</td>
              <td>0</td>
            </tr>
          </tbody>
        </table>
      </GraphHeatmap>
    </div>
  );
}
