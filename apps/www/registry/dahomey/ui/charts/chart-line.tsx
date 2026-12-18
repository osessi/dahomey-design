/*
 * Line chart: trends to compare. Several series, dashed ones for a previous period or a
 * forecast, optional dots and a reference line for a goal.
 */
"use client";

import { CartesianChart, type CartesianChartProps } from "./cartesian";

export type LineChartProps = Omit<CartesianChartProps, "stacked">;

export function LineChart(props: LineChartProps) {
  return <CartesianChart kind="line" {...props} />;
}
