"use client";

/**
 * Onboarding checklist demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OnboardingChecklist } from "@/registry/dahomey/hairline/onboarding-checklist";
import "./_sounds";

import { stub } from "../stub";

const importMenu = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<OnboardingChecklist
  tasks={[
    { id: "menu", title: "Add your menu", description: "Flavours, sizes and prices.", action: { label: "Import menu", pendingLabel: "Importing", onClick: importMenu } },
    { id: "payments", title: "Connect payments", action: { label: "Connect", href: "/settings/payments" } },
  ]}
/>
    </div>
  );
}
