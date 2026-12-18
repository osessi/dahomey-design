/*
 * Area chart: a quantity over time, the flat area under the line suggesting volume. One or
 * more series, stacked or overlapping, with a dashed series for a previous period.
 */
"use client";

import { CartesianChart, type CartesianChartProps } from "./cartesian";

export type AreaChartProps = CartesianChartProps;

export function AreaChart(props: AreaChartProps) {
  return <CartesianChart kind="area" {...props} />;
}
