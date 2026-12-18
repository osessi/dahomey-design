/**
 * Handoff Card, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HandoffCard } from "./handoff-card";

export default function HandoffCardDemo() {
  return (
    <HandoffCard
      from={{ name: "Leo Brandt", initials: "LB", avatarClassName: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" }}
      links={[
        { label: "Proration fix for annual plans", meta: "#482", kind: "pr" },
        { label: "Migration runbook", meta: "doc", kind: "doc" },
        { label: "Thread with Finance", meta: "#billing", kind: "thread" },
      ]}
      questions={[
        "Do legacy annual customers keep their price until renewal?",
        "Who signs off on the dry-run numbers, Finance or Ops?",
      ]}
      acceptedAt="4:12 PM"
      sentAt="4:10 PM"
      summary="Phase 1 is live for monthly plans. Annual plans are next: the proration PR is green, and the dry run is booked for Thursday."
      title="Billing migration, phase 2"
      to={{ name: "Ana Ruiz", initials: "AR", avatarClassName: "bg-destructive/15 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]" }}
    />
  );
}
