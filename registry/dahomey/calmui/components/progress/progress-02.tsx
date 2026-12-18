/**
 * Progress with Label, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "../../primitives/progress";

export default function ProgressLabelDemo() {
  return (
    <Progress className="w-full max-w-sm" value={56}>
      <ProgressLabel>Uploading files</ProgressLabel>
      <ProgressValue />
    </Progress>
  );
}
