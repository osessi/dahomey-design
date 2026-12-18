/**
 * Storage Usage Progress, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "@/components/dahomey/button";
import { Progress, ProgressLabel, ProgressValue } from "../../primitives/progress";

const usedGigabytes = 7.2;
const totalGigabytes = 10;

export default function ProgressStorageUsageDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Progress max={totalGigabytes} value={usedGigabytes}>
        <ProgressLabel>Storage</ProgressLabel>
        <ProgressValue />
      </Progress>
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-xs tabular-nums">
          {usedGigabytes} GB of {totalGigabytes} GB used
        </span>
        <Button size="xs" variant="outline">
          Upgrade
        </Button>
      </div>
    </div>
  );
}
