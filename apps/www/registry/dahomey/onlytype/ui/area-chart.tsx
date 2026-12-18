"use client"

/**
 * Area chart, from 0nlyType (https://thedirectors.agency/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/fonts.css";
import "../styles/base.css";
import "../styles/area-chart.css";

import { ChartLines, type LineChartProps } from "./line-chart"

type AreaChartProps = LineChartProps

/**
 * Volume as a barcode: no fill, only hairlines dropped from the line to the baseline at a close,
 * even rhythm. Several series stack, each band its own rhythm, and the readout sums them.
 */
function AreaChart(props: AreaChartProps) {
  return <ChartLines {...props} area />
}

export { AreaChart, type AreaChartProps }
