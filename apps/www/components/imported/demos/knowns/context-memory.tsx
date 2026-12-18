"use client";

/**
 * Context memory demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ContextMemory } from "@/registry/dahomey/knowns/illustrations/context-memory";

export default function Demo() {
  return (
    <div className="w-[640px] rounded-xl bg-card p-4">
      <ContextMemory
        messageCount={214}
        thread={[
          { from: "user", text: "Le client Hale veut passer en annuel." },
          { from: "agent", text: "Les plans annuels renouvellent le 3 du mois." },
          { from: "user", text: "Et pour les remboursements ?" },
          { from: "agent", text: "Au-delà de 50 crédits, une personne valide." },
          { from: "user", text: "Note aussi : réponses courtes, sans jargon." },
          { from: "agent", text: "C'est noté pour la suite." },
        ]}
        notes={[
          { id: "renouvellement", text: "Les plans annuels renouvellent le 3", tag: "Facturation" },
          { id: "remboursements", text: "Au-delà de 50 crédits, une personne valide", tag: "Règle" },
          { id: "ton", text: "Réponses courtes, sans jargon", tag: "Style" },
        ]}
        recall="remboursements"
        prompt="Rembourse 80 crédits au compte Hale"
        answer="C'est au-delà de 50 crédits : je demande l'accord d'une personne."
      />
    </div>
  );
}
