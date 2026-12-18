/**
 * Pass/fail grid, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// Pass/fail grid (Chartory chart 099): sizes xs | s | m | l, laid out again from the data at each
// size; collection "hearth" (default) or "signal" (with @chartory/signal, Code and Complete). Data in the type's shape (default: the sample). Docs:
// https://usechartory.com/docs/charts/pass-fail-grid
import { ChartView, type ChartViewProps } from "./charts/chart-view"
import { registerChart } from "./charts/defs"
import { data as sample } from "./charts/types/099-pass-fail-grid/data"
import { def } from "./charts/types/099-pass-fail-grid/layout"

registerChart(def, sample)

export type PassFailGridData = typeof sample
export type PassFailGridProps = Omit<ChartViewProps, "def" | "data" | "states"> & {
  /** the data to draw (default: the sample) */
  data?: PassFailGridData
  /** further data states: the chart morphs to them (update) or ticks through them (live, with interval) */
  states?: PassFailGridData[]
}

export function PassFailGrid(props: PassFailGridProps) {
  return <ChartView def={def} {...props} />
}
