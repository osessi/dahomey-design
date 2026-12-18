"use client";

/**
 * Code annoté demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Annotate } from "@/registry/dahomey/mdxcn/annotate/annotate";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Annotate title="prix.ts">
        <pre>
          <code className="language-ts">{`export function prixTTC(total: number) {
        const tva = total * 0.18 // (1)
        return Math.round((total + tva) * 100) / 100 // (2)
      }
      `}</code>
        </pre>
        <ol>
          <li>La TVA à 18 %, calculée sur le montant hors taxes.</li>
          <li>Arrondi au centime, pour l'affichage et la facture.</li>
        </ol>
      </Annotate>
    </div>
  );
}
