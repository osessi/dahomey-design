"use client";

/**
 * Tab overload demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TabOverload } from "@/registry/dahomey/knowns/illustrations/tab-overload";

export default function Demo() {
  return (
    <div className="w-[480px] rounded-xl bg-card p-4">
      <TabOverload windows={["Docs", "Messagerie", "Tableau", "Journaux"]} color="primary" />
    </div>
  );
}
