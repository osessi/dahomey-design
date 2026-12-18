"use client";

/**
 * Uptime bar demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UptimeBar } from "@/registry/dahomey/knowns/uptime-bar/uptime-bar";

const days = (seed: number) =>
  Array.from({ length: 90 }, (_, i) => {
    const d = new Date(2026, 8, 6 + i);
    const r = (i * 37 + seed * 11) % 97;
    const status = r === 3 ? "down" : r % 23 === 5 ? "degraded" : "up";
    return { date: d, status: status as "up" | "down" | "degraded", downtimeMinutes: status === "down" ? 46 : status === "degraded" ? 12 : 0 };
  });

export default function Demo() {
  return (
    <div className="grid w-[640px] gap-5 rounded-xl bg-card p-5">
      <UptimeBar label="Point d'accès du modèle" sublabel="modèle principal" days={days(1)} />
      <UptimeBar label="Passerelle d'outils" days={days(4)} />
    </div>
  );
}
