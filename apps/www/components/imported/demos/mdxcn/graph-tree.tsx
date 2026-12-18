"use client";

/**
 * Arborescence ASCII demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphTree } from "@/registry/dahomey/mdxcn/graph-tree/graph-tree";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphTree title="REGISTRE">
        <ul>
          <li>
            components/dahomey
            <ul>
              <li>
                graph-frame
                <ul>
                  <li>graph-frame.tsx — interface</li>
                  <li>graph-motion.ts — utilitaire</li>
                </ul>
              </li>
              <li>
                graph-tree
                <ul>
                  <li>
                    <strong>graph-tree.tsx</strong> — interface
                  </li>
                </ul>
              </li>
            </ul>
          </li>
        </ul>
      </GraphTree>
    </div>
  );
}
