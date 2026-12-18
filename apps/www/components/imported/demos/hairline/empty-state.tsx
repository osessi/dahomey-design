"use client";

/**
 * Empty state demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EmptyState } from "@/registry/dahomey/hairline/empty-state";
import "./_sounds";

import { stub } from "../stub";

const createProject = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<EmptyState
  scene="inbox"
  title="No projects yet"
  description="Start one and invite your team."
  action={{ label: "Create project", pendingLabel: "Creating", successLabel: "Created", onAction: createProject }}
/>
    </div>
  );
}
