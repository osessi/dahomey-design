"use client";

/**
 * Étapes numérotées ASCII demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Steps } from "@/registry/dahomey/mdxcn/steps/steps";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Steps title="INSTALLATION">
        <ol>
          <li>
            <p>Copier le code</p>
            <p>Lancez la commande d'ajout. Les fichiers arrivent dans le projet.</p>
          </li>
          <li>
            <p>
              <strong>L'enregistrer</strong>
            </p>
            <p>Exportez le composant depuis mdx-components.tsx.</p>
          </li>
          <li>
            <p>
              <em>Écrire</em>
            </p>
            <p>Utilisez-le entre deux paragraphes, sans ligne d'import.</p>
          </li>
        </ol>
      </Steps>
    </div>
  );
}
