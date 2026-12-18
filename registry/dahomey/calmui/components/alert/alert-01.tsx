/**
 * Primary Alert, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CircleFadingArrowUpIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../../primitives/alert";

export default function AlertDemo() {
  return (
    <Alert className="max-w-sm">
      <CircleFadingArrowUpIcon className="size-4" />
      <AlertTitle>Update Available</AlertTitle>
      <AlertDescription>
        A new version of the app is now available.
      </AlertDescription>
    </Alert>
  );
}
