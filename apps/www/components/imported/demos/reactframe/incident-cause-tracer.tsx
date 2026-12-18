"use client";

/**
 * Incident Cause Tracer demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { IncidentCauseTracer } from "@/registry/dahomey/reactframe/incident-cause-tracer/incident-cause-tracer";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <IncidentCauseTracer />
    </div>
  );
}
