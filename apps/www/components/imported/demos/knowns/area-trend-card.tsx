"use client";

/**
 * Area trend card demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AreaTrendCard } from "@/registry/dahomey/knowns/blocks/analytics/area-trend-card";

const DATA = [
  { mois: "Juin", web: 4200, mobile: 2100, api: 900 },
  { mois: "Juil.", web: 4600, mobile: 2400, api: 1100 },
  { mois: "Août", web: 4300, mobile: 2600, api: 1300 },
  { mois: "Sept.", web: 5100, mobile: 2900, api: 1500 },
  { mois: "Oct.", web: 5600, mobile: 3300, api: 1900 },
  { mois: "Nov.", web: 6200, mobile: 3600, api: 2300 },
];

export default function Demo() {
  return (
    <div className="w-[520px]">
      <AreaTrendCard
        title="Utilisateurs actifs"
        data={DATA}
        x="mois"
        series={[
          { key: "web", label: "Web" },
          { key: "mobile", label: "Mobile" },
          { key: "api", label: "API" },
        ]}
        periods={[
          { id: "6m", label: "6 derniers mois" },
          { id: "12m", label: "12 derniers mois" },
        ]}
        defaultPeriod="6m"
        delta={0.082}
        unit="utilisateurs"
      />
    </div>
  );
}
