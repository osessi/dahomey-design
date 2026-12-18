/**
 * Spiral year, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// Spiral year (Chartory chart 051): sizes xs | s | m | l, laid out again from the data at each
// size; collection "hearth" (default) or "signal" (with @chartory/signal, Code and Complete). Data in the type's shape (default: the sample). Docs:
// https://usechartory.com/docs/charts/spiral-year
import { ChartView, type ChartViewProps } from "./charts/chart-view"
import { registerChart } from "./charts/defs"
import { data as sample } from "./charts/types/051-spiral-year/data"
import { def } from "./charts/types/051-spiral-year/layout"

registerChart(def, sample)

export type SpiralYearData = typeof sample
export type SpiralYearProps = Omit<ChartViewProps, "def" | "data" | "states"> & {
  /** the data to draw (default: the sample) */
  data?: SpiralYearData
  /** further data states: the chart morphs to them (update) or ticks through them (live, with interval) */
  states?: SpiralYearData[]
}

export function SpiralYear(props: SpiralYearProps) {
  return <ChartView def={def} {...props} />
}
