"use client";

/**
 * Onboarding checklist demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OnboardingChecklist } from "@/registry/dahomey/knowns/blocks/onboarding/onboarding-checklist";

export default function Demo() {
  return (
    <div className="w-[400px]">
      <OnboardingChecklist
        title="Bien démarrer"
        description="Quatre étapes, une dizaine de minutes."
        steps={[
          { id: "espace", title: "Créer votre espace", done: true },
          { id: "equipe", title: "Inviter votre équipe", done: true },
          { id: "agent", title: "Connecter votre premier agent", description: "Ses exécutions apparaîtront ici.", cta: { label: "Connecter un agent", onClick: () => {} }, how: "Copiez une clé depuis Réglages, Clés d'API." },
          { id: "budget", title: "Fixer un budget mensuel", locked: "Connectez d'abord un agent" },
        ]}
        onSnooze={() => {}}
        onDismiss={() => {}}
      />
    </div>
  );
}
