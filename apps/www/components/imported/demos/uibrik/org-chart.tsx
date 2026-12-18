"use client";

/**
 * Org Chart demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OrgChart } from "@/registry/dahomey/uibrik/org-chart/org-chart";

const teamColors = {
  Executive: "var(--muted-foreground)",
  Engineering: "var(--primary)",
  Design: "var(--brand-2)",
  Sales: "var(--primary)",
  Operations: "var(--brand-3)",
};

export default function Preview() {
  return (
    <div style={{"maxWidth":"100%","width":560,"height":520}}>
    <OrgChart
      defaultDepth={2}
      stackReports
      minimap
      teamColors={teamColors}
      onSelect={(person) => {}}
    />
    </div>
  );
}
