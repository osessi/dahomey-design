"use client";

/**
 * AppCard demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AppCard } from "@/registry/dahomey/neonui/app-card/app-card";
import { apps } from "@/registry/dahomey/neonui/app-card/fixtures";

export const AppCardDemo = () => (
  <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
    {apps.map((app) => (
      <AppCard
        description={app.description}
        href="#"
        key={app.name}
        name={app.name}
        onClick={(event) => event.preventDefault()}
        plan={app.plan}
        status={app.status}
        updatedAt={app.updatedAt}
      />
    ))}
  </div>
);

export default AppCardDemo;
