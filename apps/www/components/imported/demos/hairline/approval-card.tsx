"use client";

/**
 * Approval card demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ApprovalCard } from "@/registry/dahomey/hairline/approval-card";
import "./_sounds";

import { stub } from "../stub";

const send = stub();
const skip = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ApprovalCard
  title="Send email to 3 people"
  description="The agent drafted a follow-up and wants to send it from your address."
  details={[
    { label: "To", value: "maya@acme.com, +2 more" },
    { label: "Subject", value: "Thursday tasting menu" },
  ]}
  onApprove={send}
  onDeny={skip}
/>
    </div>
  );
}
