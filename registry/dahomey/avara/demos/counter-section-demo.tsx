"use client";

/**
 * Counter Section, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import {
  CounterSection,
  type CounterSectionVariant,
  type StatItem,
} from "../blocks/CounterSectionBlock";

export default function CounterSectionDemo({
  variant = "cyber-hud",
  stats,
}: {
  variant?: CounterSectionVariant;
  stats?: StatItem[];
}) {
  return (
    <div className="w-full">
      <CounterSection variant={variant} stats={stats} className="w-full" />
    </div>
  );
}
