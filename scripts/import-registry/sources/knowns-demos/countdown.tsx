"use client";

import { useState } from "react";
import { Countdown } from "@/components/ui/knowns/countdown/countdown";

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
