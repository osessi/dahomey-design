/**
 * UpgradeDialog, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { UpgradePlan } from "./upgrade-dialog";

/** The paid tier the platform sells. */
export const launchPlan: UpgradePlan = {
  features: [
    "Dedicated project",
    "Always-on compute, no cold starts",
    "Database branching and snapshots",
    "10 GB storage, 100 GB egress",
    "Priority builds",
  ],
  name: "Launch",
  note: "billing starts today · cancel anytime",
  price: 19,
};
