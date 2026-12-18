"use client";

/**
 * KPI Tile demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KpiTile } from "@/registry/dahomey/uibrik/kpi-tile/kpi-tile";

const format = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

export default function Preview() {
  return (
    <>
    <KpiTile
      title="Revenue"
      deltaLabel="vs last month"
      invert={false}
      area
      accent=""
      format={format}
    />
    </>
  );
}
