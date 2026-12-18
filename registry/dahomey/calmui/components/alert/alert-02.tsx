/**
 * Destructive Alert, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../../primitives/alert";

export default function AlertDestructiveDemo() {
  return (
    <Alert className="max-w-sm" variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>Payment failed</AlertTitle>
      <AlertDescription>
        Your card was declined. Please update your billing details.
      </AlertDescription>
    </Alert>
  );
}
