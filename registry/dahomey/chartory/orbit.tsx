/**
 * Orbit, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// Orbit (Chartory chart 041): sizes xs | s | m | l, laid out again from the data at each
// size; collection "hearth" (default) or "signal" (with @chartory/signal, Code and Complete). Data in the type's shape (default: the sample). Docs:
// https://usechartory.com/docs/charts/orbit
import { ChartView, type ChartViewProps } from "./charts/chart-view"
import { registerChart } from "./charts/defs"
import { data as sample } from "./charts/types/041-orbit/data"
import { def } from "./charts/types/041-orbit/layout"

registerChart(def, sample)

export type OrbitData = typeof sample
export type OrbitProps = Omit<ChartViewProps, "def" | "data" | "states"> & {
  /** the data to draw (default: the sample) */
  data?: OrbitData
  /** further data states: the chart morphs to them (update) or ticks through them (live, with interval) */
  states?: OrbitData[]
}

export function Orbit(props: OrbitProps) {
  return <ChartView def={def} {...props} />
}
