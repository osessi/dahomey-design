"use client";

/**
 * Range Meter demo, from PanelUI (https://panelui.dev).
 * Copyright (c) 2026 Khalid Abdi. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RangeMeter } from "@/registry/dahomey/panelui/range-meter"

/** Three readings nobody can change: without `onValueChange` it is a meter. */
const READINGS = [
  { name: 'Build cache', used: 71, color: 'primary' },
  { name: 'Artifact storage', used: 88, color: 'warning' },
  { name: 'Log retention', used: 34, color: 'info' },
] as const;


function RangeMeterReadings() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      {READINGS.map((reading) => (
        <div key={reading.name} className="flex flex-col">
          <RangeMeter.Label>{reading.name}</RangeMeter.Label>
          <RangeMeter
            value={reading.used}
            color={reading.color}
            formatValue={(value) => `${value}%`}
            label={reading.name}
            valueText={`${reading.used} percent used`}
          />
        </div>
      ))}
    </div>
  );
}


export default RangeMeterReadings
