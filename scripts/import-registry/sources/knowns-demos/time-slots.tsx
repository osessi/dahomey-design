"use client";

import { useState } from "react";
import { TimeSlots, buildSlots } from "@/components/ui/knowns/time-slots/time-slots";

const day = new Date(2026, 11, 8);
const busy = [{ start: new Date(2026, 11, 8, 10, 0), end: new Date(2026, 11, 8, 11, 30) }];
const slots = buildSlots({ day, from: "09:00", to: "16:00", step: 30, busy });

export default function Demo() {
  const [value, setValue] = useState<Date | undefined>(slots[6]?.start);
  return (
    <div className="w-[400px]">
      <TimeSlots slots={slots} value={value} onValueChange={(s) => setValue(s?.start)} onConfirm={() => {}} />
    </div>
  );
}
