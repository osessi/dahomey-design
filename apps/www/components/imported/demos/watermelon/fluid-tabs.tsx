"use client";

/**
 * Fluid Tabs (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FluidTabs } from "@/registry/dahomey/watermelon/fluid-tabs";
import { ChartPie as BiSolidPieChartAlt2 } from "lucide-react";
import { Inbox as FaInbox, Landmark as FaLandmark } from "lucide-react";

const tabs = [
  { id: 'accounts', label: 'Accounts', icon: <FaLandmark size={22} /> },
  { id: 'deposits', label: 'Deposits', icon: <FaInbox size={22} /> },
  { id: 'funds', label: 'Funds', icon: <BiSolidPieChartAlt2 size={22} /> },
];

function FluidTabsDemo() {
  return (
    <div className="flex items-center justify-center">
      <FluidTabs tabs={tabs} />
    </div>
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="fluid-tabs">
      <FluidTabsDemo />
    </ScopedLayoutGroup>
  );
}
