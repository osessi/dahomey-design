"use client";

/**
 * Step Flow, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StepFlow } from "./step-flow";

export default function StepFlowDemo() {
  return <StepFlow onComplete={() => new Promise((resolve) => setTimeout(resolve, 900))} />;
}
