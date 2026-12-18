"use client";

/**
 * Schedule, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  ScheduleCard,
  type ScheduleRun,
} from "../elements/schedule-card";

const HISTORY: readonly ScheduleRun[] = [
  { id: "1", at: "Aujourd'hui, 06:00", ok: true },
  { id: "2", at: "Hier, 06:00", ok: true },
  { id: "3", at: "Sam., 06:00", ok: false },
];

export function ScheduleCardDemo() {
  const [enabled, setEnabled] = useState(true);

  return (
    <ScheduleCard
      name="Trier la file des tickets"
      cadence="tous les jours à 06:00"
      nextRun="Demain, 06:00"
      enabled={enabled}
      history={HISTORY}
      onToggle={() => setEnabled((current) => !current)}
    />
  );
}
