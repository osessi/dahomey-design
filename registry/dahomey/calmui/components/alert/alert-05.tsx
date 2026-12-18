/**
 * Alert with Action, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CircleFadingArrowUpIcon } from "lucide-react";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "../../primitives/alert";
import { Button } from "@/components/dahomey/button";

export default function AlertWithActionDemo() {
  return (
    <Alert className="max-w-sm">
      <CircleFadingArrowUpIcon />
      <AlertTitle>Update available</AlertTitle>
      <AlertDescription>
        A new version of the app is now available.
      </AlertDescription>
      <AlertAction>
        <Button size="xs">Update</Button>
      </AlertAction>
    </Alert>
  );
}
