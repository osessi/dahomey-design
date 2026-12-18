/**
 * Dashboard Header, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DashboardHeader } from "./dashboard-header";

export default function DashboardHeaderDemo() {
  return (
    <div className="p-4 sm:p-8">
      <DashboardHeader dailyGoal={2250} title="Storefront overview" />
    </div>
  );
}
