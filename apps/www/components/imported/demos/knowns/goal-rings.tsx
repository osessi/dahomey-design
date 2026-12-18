"use client";

/**
 * Goal rings demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GoalRings } from "@/registry/dahomey/knowns/blocks/analytics/goal-rings";

export default function Demo() {
  return (
    <div className="w-[420px]">
      <GoalRings
        title="Objectifs de l'équipe"
        description="Mardi 17 novembre"
        centerLabel="Global"
        goals={[
          { label: "Relectures", value: 420, goal: 600, unit: "exécutions" },
          { label: "Évaluations", value: 45, goal: 30, unit: "min" },
          { label: "Déploiements", value: 11, goal: 12, unit: "déploiements" },
        ]}
      />
    </div>
  );
}
