/**
 * Stock sawtooth, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// Stock sawtooth (Chartory chart 084): sizes xs | s | m | l, laid out again from the data at each
// size; collection "hearth" (default) or "signal" (with @chartory/signal, Code and Complete). Data in the type's shape (default: the sample). Docs:
// https://usechartory.com/docs/charts/stock-sawtooth
import { ChartView, type ChartViewProps } from "./charts/chart-view"
import { registerChart } from "./charts/defs"
import { data as sample } from "./charts/types/084-stock-sawtooth/data"
import { def } from "./charts/types/084-stock-sawtooth/layout"

registerChart(def, sample)

export type StockSawtoothData = typeof sample
export type StockSawtoothProps = Omit<ChartViewProps, "def" | "data" | "states"> & {
  /** the data to draw (default: the sample) */
  data?: StockSawtoothData
  /** further data states: the chart morphs to them (update) or ticks through them (live, with interval) */
  states?: StockSawtoothData[]
}

export function StockSawtooth(props: StockSawtoothProps) {
  return <ChartView def={def} {...props} />
}
