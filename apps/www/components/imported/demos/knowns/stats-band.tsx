"use client";

/**
 * Stats band demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StatsBand } from "@/registry/dahomey/knowns/blocks/marketing/stats-band";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <StatsBand
        tone="divided"
        stats={[
          { value: 12_400_000, label: "exécutions d'agents ce mois-ci", format: { notation: "compact" }, visual: { kind: "trend", values: [3, 4, 4, 6, 5, 7, 8, 11, 12] }, context: "+38 % sur le mois dernier." },
          { value: 99.98, label: "disponibilité sur 30 jours", suffix: " %", format: { maximumFractionDigits: 2 } },
          { value: 142, label: "délai médian du premier jeton", suffix: " ms" },
        ]}
        footnote="Exemple de données, janvier à octobre 2026."
      />
    </div>
  );
}
