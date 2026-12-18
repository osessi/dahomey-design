"use client";

/**
 * Feedback Action (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FeedbackAction } from "@/registry/dahomey/watermelon/feedback-action";

export default function FeedbackActionDemo() {
  const handleSyncRetry = () => {
    console.log('Retrying sync...');
  };

  return (
    <FeedbackAction
      errorMessage="Sync Failed"
      loadingMessage="Syncing"
      onRetry={handleSyncRetry}
    />
  );
}
