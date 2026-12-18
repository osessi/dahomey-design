"use client";

/**
 * Encadré de note en caractères demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Callout } from "@/registry/dahomey/mdxcn/callout/callout";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Callout type="warning">
        <p>
          La commande copie les fichiers dans le projet. Rien à mettre à jour
          ensuite : le code vous appartient, modifiez-le directement.
        </p>
      </Callout>
    </div>
  );
}
