"use client";

/**
 * Progress demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { Progress } from "@/registry/dahomey/neobrutal/progress";

export default function ProgressDemo() {
  const [progress, setProgress] = React.useState(13);

  React.useEffect(() => {
    const timer = setTimeout(() => setProgress(66), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="grid w-[60%] gap-5">
      <div className="grid gap-2">
        <p className="text-sm font-bold">Measured progress</p>
        <Progress value={progress} aria-label="Loading progress" />
      </div>
      <div className="grid gap-2">
        <p className="text-sm font-bold">Unknown total</p>
        <Progress value={null} aria-label="Processing progress" />
      </div>
    </div>
  );
}
