"use client";

/**
 * Onboarding Setup (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import  { useState } from "react";
import { OnboardingSetup } from "@/registry/dahomey/watermelon/onboarding-setup";

export default function OnboardingSetupDemo() {
  const [focus, setFocus] = useState("deals");
  const [revenue, setRevenue] = useState("$100k – $200k");
  const [role, setRole] = useState("");

  return (
    <OnboardingSetup
      title="How do you plan to use the CRM?"
      subtitle="We'll personalize dashboards, views, and recommendations for you."
      focusOptions={[
        { id: "deals", label: "Managing deals" },
        { id: "operations", label: "Operations" },
        { id: "automation", label: "Automation" },
        { id: "support", label: "Customer support" },
        { id: "accounts", label: "Account management" },
      ]}
      selectedFocus={focus}
      onFocusChange={setFocus}
      revenue={revenue}
      onRevenueChange={setRevenue}
      role={role}
      onRoleChange={setRole}
      step={5}
      totalSteps={14}
      onContinue={() => console.log("Next step")}
      imageUrl="/demo-media/render-plant.webp"
    />
  );
}
