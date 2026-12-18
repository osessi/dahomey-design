/*
 * Bar chart: values by category or period, grouped side by side or stacked with a hairline
 * seam. The hovered band is highlighted and the other bars step back.
 */
"use client";

import { CartesianChart, type CartesianChartProps } from "./cartesian";

export type BarChartProps = Omit<CartesianChartProps, "curve" | "dots">;

export function BarChart(props: BarChartProps) {
  return <CartesianChart kind="bar" {...props} />;
}
