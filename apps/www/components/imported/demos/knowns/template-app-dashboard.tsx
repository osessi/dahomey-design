"use client";

/**
 * App dashboard demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AppDashboardTemplate } from "@/registry/dahomey/knowns/blocks/templates/app-dashboard";

export default function Demo() {
  return (
    <div className="h-[800px] w-[1280px] overflow-hidden">
      <AppDashboardTemplate layout="fill" />
    </div>
  );
}
