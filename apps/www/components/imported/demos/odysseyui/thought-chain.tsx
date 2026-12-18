"use client";

/**
 * Chaîne de réflexion demo, from Odyssey UI (https://odysseyui.com).
 * No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: Shr3kx (Odyssey UI), https://github.com/shr3kx/odysseyUI.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ThoughtChain, ThoughtChainContent, ThoughtChainItem, ThoughtChainStep, ThoughtChainTrigger } from "@/registry/dahomey/odysseyui/ai/thought-chain";

// Odyssey UI's docs demo, in French and without product names.
export default function Preview() {
  return (
    <div className="w-full max-w-md px-6 py-8">
      <ThoughtChain>
        <ThoughtChainStep status="done">
          <ThoughtChainTrigger>Comprendre le projet</ThoughtChainTrigger>
          <ThoughtChainContent>
            <ThoughtChainItem>47 fichiers parcourus dans src/ et packages/</ThoughtChainItem>
            <ThoughtChainItem>Composants React typés et feuilles de style utilitaires</ThoughtChainItem>
            <ThoughtChainItem>Aucune couche d&apos;authentification existante</ThoughtChainItem>
          </ThoughtChainContent>
        </ThoughtChainStep>
        <ThoughtChainStep status="active">
          <ThoughtChainTrigger>Préparer la mise en œuvre</ThoughtChainTrigger>
          <ThoughtChainContent>
            <ThoughtChainItem>Choix de la gestion des sessions</ThoughtChainItem>
            <ThoughtChainItem>Conception du contrôle des routes protégées</ThoughtChainItem>
          </ThoughtChainContent>
        </ThoughtChainStep>
        <ThoughtChainStep status="pending">
          <ThoughtChainTrigger>Écrire le code</ThoughtChainTrigger>
          <ThoughtChainContent>
            <ThoughtChainItem>auth.ts — configuration du fournisseur</ThoughtChainItem>
            <ThoughtChainItem>middleware.ts — protection des routes</ThoughtChainItem>
            <ThoughtChainItem>Enveloppe de session</ThoughtChainItem>
          </ThoughtChainContent>
        </ThoughtChainStep>
      </ThoughtChain>
    </div>
  );
}
