/**
 * Alert Title Only, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Rosette as CircleCheckIcon } from "../../kit/rosette";
import { Alert, AlertTitle } from "../../primitives/alert";

export default function AlertTitleOnlyDemo() {
  return (
    <Alert className="max-w-sm">
      <CircleCheckIcon />
      <AlertTitle>Your changes have been saved.</AlertTitle>
    </Alert>
  );
}
