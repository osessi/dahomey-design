"use client";

/**
 * Alert demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Rosette as CircleCheckBig } from "@/registry/dahomey/neobrutal/kit/rosette";

import { Alert, AlertDescription, AlertTitle } from "@/registry/dahomey/neobrutal/alert";

export default function AlertDemo() {
  return (
    <Alert className="w-full max-w-xl">
      <CircleCheckBig aria-hidden="true" />
      <AlertTitle>Registry checks passed</AlertTitle>
      <AlertDescription>
        The schema, generated files, and fresh consumer builds are ready for review.
      </AlertDescription>
    </Alert>
  );
}
