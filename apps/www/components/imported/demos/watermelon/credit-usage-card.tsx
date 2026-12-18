"use client";

/**
 * Credit Usage Card (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CreditUsageCard } from "@/registry/dahomey/watermelon/credit-usage-card";

const CreditUsageCardDemo = () => {
  const customHistory = [
    { date: 'Dec 21, 09:26 PM', model: 'Reasoning model', credits: '641.5K', cost: '$0.54' },
    { date: 'Dec 21, 09:21 PM', model: 'Reasoning model', credits: '334.1K', cost: '$0.27' },
    { date: 'Dec 21, 09:18 PM', model: 'Code model', credits: '194.4K', cost: '$0.11' },
    { date: 'Dec 21, 09:16 PM', model: 'Reasoning model', credits: '277.1K', cost: '$0.21' },
  ];

  return (
    <CreditUsageCard 
      usedCreditsPercent={56.4}
      totalCreditsLabel="100M CREDITS"
      creditsUsedLabel="56.4M"
      creditsLeftLabel="43.6M"
      usageHistory={customHistory}
      onAutoSwitchChange={(enabled) => console.log("Auto-switch is now:", enabled)}
      onManagePlan={() => alert("Redirecting to billing...")}
      onViewAll={() => console.log("Showing all history")}
    />
  );
};

export default CreditUsageCardDemo;