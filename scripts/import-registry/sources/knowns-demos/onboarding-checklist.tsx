"use client";

import { OnboardingChecklist } from "@/components/ui/knowns/blocks/onboarding/onboarding-checklist";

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
