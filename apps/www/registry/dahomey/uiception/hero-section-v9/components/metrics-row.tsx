/**
 * Héros avec tableau de bord vivant, from uiception (https://uiception.com).
 * Copyright (c) 2026 Jeffery Pippitt. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import MetricCard from "./metric-card"

export default function MetricsRow({
  metrics,
}: {
  metrics: ReadonlyArray<{ value: string; label: string; pulseKey: number }>
}) {
  return (
    <div className="hero-v9-metrics relative z-1">
      {metrics.map((metric) => (
        <MetricCard
          key={metric.label}
          value={metric.value}
          label={metric.label}
          pulseKey={metric.pulseKey}
        />
      ))}
    </div>
  )
}
