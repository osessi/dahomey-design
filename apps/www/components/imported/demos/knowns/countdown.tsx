"use client";

/**
 * Countdown demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Countdown } from "@/registry/dahomey/knowns/countdown/countdown";

const launch = new Date("2027-03-01T15:00:00Z");

export default function Demo() {
  const [soon] = useState(() => new Date(Date.now() + (2 * 3600 + 14 * 60 + 30) * 1000));
  return (
    <div className="grid justify-items-center gap-6">
      <Countdown to={launch} size="lg" separators labels={{ days: "jours", hours: "heures", minutes: "minutes", seconds: "secondes" }} />
      <Countdown to={soon} units={["hours", "minutes", "seconds"]} variant="flip" size="md" separators labels={{ hours: "heures", minutes: "minutes", seconds: "secondes" }} />
    </div>
  );
}
