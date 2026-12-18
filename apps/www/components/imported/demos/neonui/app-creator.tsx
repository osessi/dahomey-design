"use client";

/**
 * AppCreator demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";

import { AppCreator } from "@/registry/dahomey/neonui/app-creator/app-creator";
import { samplePrompts } from "@/registry/dahomey/neonui/app-creator/fixtures";

export const AppCreatorDemo = () => {
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <AppCreator
        isCreating={creating}
        placeholderPrompts={samplePrompts}
        onCreate={(prompt, plan) => {
          setCreating(true);
          setCreated(null);
          window.setTimeout(() => {
            setCreating(false);
            setCreated(`${plan}: ${prompt}`);
          }, 1800);
        }}
      />
      {created ? (
        <p className="font-mono text-muted-foreground text-xs">
          created {created}
        </p>
      ) : null}
    </div>
  );
};

export default AppCreatorDemo;
