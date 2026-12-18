"use client";

/**
 * Earnings chart demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: sample monthly earnings.
import { EarningsChart, type EarningsBar } from "@/registry/dahomey/hairline/earnings-chart";

const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
const VALUES = [3900, 4300, 4100, 5200, 6100, 5800, 7400, 6900, 8200, 9100, 8700, 10400];
const bars: EarningsBar[] = MONTHS.map((label, i) => ({ key: `m${i}`, label, value: VALUES[i] }));

export default function Demo() {
  return (
    <div className="w-[540px] max-w-full">
      <EarningsChart
        title="Gagné cette année"
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
        periods={[
          { id: "6m", label: "6M", bars: bars.slice(6), previous: 41200, comparison: "contre juil. à déc. 2025" },
          { id: "1y", label: "1A", bars, previous: 61940, comparison: "contre l'an dernier" },
        ]}
        defaultValue="1y"
      />
    </div>
  );
}
