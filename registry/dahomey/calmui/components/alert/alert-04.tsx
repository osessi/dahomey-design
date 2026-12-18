/**
 * Warning Alert, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../../primitives/alert";

export default function AlertWarningDemo() {
  return (
    <Alert className="max-w-sm text-primary *:data-[slot=alert-description]:text-primary/90 dark:*:data-[slot=alert-description]:text-primary/90">
      <TriangleAlertIcon />
      <AlertTitle>Storage almost full</AlertTitle>
      <AlertDescription>
        You have used 90% of your storage. Upgrade your plan to avoid
        interruptions.
      </AlertDescription>
    </Alert>
  );
}
