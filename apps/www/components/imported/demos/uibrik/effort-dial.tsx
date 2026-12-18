"use client";

/**
 * Effort Dial demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EffortDial } from "@/registry/dahomey/uibrik/effort-dial/effort-dial";

const labels = ["Very easy", "Easy", "Okay", "Hard", "Very hard"];

const colors = ["var(--brand-3)", "var(--brand-3)", "var(--primary)", "var(--primary)", "var(--destructive)"];

export default function Preview() {
  return (
    <>
    <EffortDial
      prompt="How easy was it to get set up?"
      labels={labels}
      colors={colors}
      hardPrompt="What got in the way?"
      width={360}
      defaultValue={null}
      submitLabel="Send"
      thanksLabel="Thanks, that helps"
      onSubmit={(feedback) => {}}
    />
    </>
  );
}
