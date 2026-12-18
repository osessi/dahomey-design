"use client";

/**
 * Feedback (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {FeedbackComponent} from "@/registry/dahomey/watermelon/feedback";

function FeedbackComponentDemo() {
  const handleSubmit = (data: { rating: 'up' | 'down'; feedback: string }) => {
    console.log('Feedback submitted:', data);
  };

  return (
    <div className="flex items-center justify-center">
    <FeedbackComponent onSubmit={handleSubmit} />
    </div>
  );
};

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="feedback">
      <FeedbackComponentDemo />
    </ScopedLayoutGroup>
  );
}
