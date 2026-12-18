"use client";

/**
 * Comparison table demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ComparisonTable } from "@/registry/dahomey/hairline/comparison-table";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ComparisonTable
  yearlyBadge="Save 20%"
  plans={[
    { id: "free", name: "Free", price: 0, cta: { label: "Start free", href: "/signup" } },
    { id: "pro", name: "Pro", price: { monthly: 24, yearly: 19 }, featured: true, badge: "Popular", cta: { label: "Start a trial", href: "/signup?plan=pro" } },
  ]}
  groups={[
    { title: "Usage", rows: [{ label: "Projects", values: { free: "3", pro: "Unlimited" } }] },
    { title: "Security", rows: [{ label: "Single sign-on", values: { free: false, pro: true } }] },
  ]}
/>
    </div>
  );
}
