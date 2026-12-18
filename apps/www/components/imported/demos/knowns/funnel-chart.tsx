"use client";

/**
 * Funnel chart demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FunnelChart } from "@/registry/dahomey/knowns/blocks/analytics/funnel-chart";

export default function Demo() {
  return (
    <div className="w-[520px] rounded-xl bg-card p-5">
      <FunnelChart
        unit="personnes"
        dropLabel="Plus forte perte"
        steps={[
          { label: "Inscription", n: 4820 },
          { label: "Courriel vérifié", n: 3910 },
          { label: "Source connectée", n: 2140 },
          { label: "Premier rapport", n: 1610 },
        ]}
        format={(n) => n.toLocaleString("fr-FR")}
      />
    </div>
  );
}
