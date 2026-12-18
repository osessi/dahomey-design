"use client";

/**
 * Questions fréquentes ASCII demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Faq } from "@/registry/dahomey/mdxcn/faq/faq";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Faq>
        <h3>Est-ce un paquet npm ?</h3>
        <p>
          Non. La commande copie le code dans <code>components/dahomey</code>. Il
          vous appartient.
        </p>
        <h3>Faut-il MDX ?</h3>
        <p>
          Non. Chaque composant accepte aussi ses données en propriétés, et chaque
          figure a son double en ASCII pour un fichier <code>.md</code>.
        </p>
        <h3>
          <strong>Pourquoi ma frise est-elle vide ?</strong>
        </h3>
        <p>
          Votre <code>mdx-components.tsx</code> remplace <code>li</code> par son
          propre composant. Enveloppez la table dans <code>withMdxcn</code>.
        </p>
      </Faq>
    </div>
  );
}
