/**
 * Success Alert, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Rosette as CircleCheckIcon } from "../../kit/rosette";
import { Alert, AlertDescription, AlertTitle } from "../../primitives/alert";

export default function AlertSuccessDemo() {
  return (
    <Alert className="max-w-sm text-brand-3 *:data-[slot=alert-description]:text-brand-3/90 dark:*:data-[slot=alert-description]:text-brand-3/90">
      <CircleCheckIcon />
      <AlertTitle>Payment received</AlertTitle>
      <AlertDescription>
        Your subscription is active. A receipt has been sent to your email.
      </AlertDescription>
    </Alert>
  );
}
