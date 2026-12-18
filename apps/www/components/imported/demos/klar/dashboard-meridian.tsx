"use client";

/**
 * Meridian Freight · Control tower demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Dashboard from "@/registry/dahomey/klar/dashboards/meridian";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

export default function Preview() {
  return (
    <div style={{ height: 860 }} className="w-full">
      <KlarScope>
        <Dashboard />
      </KlarScope>
    </div>
  );
}
