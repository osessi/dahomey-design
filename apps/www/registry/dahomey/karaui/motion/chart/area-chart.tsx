"use client";

/**
 * Performance Report, from karaUI (https://karaui.kamisama-v0.my.id).
 * Copyright (c) 2026 Saurabh Chauhan (beUI, original work), Copyright (c) 2026 kara (karaUI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  CartesianChart,
  type CartesianChartProps,
} from "./cartesian";

export interface AreaChartProps extends CartesianChartProps {
  /** Gradient fades toward the baseline; solid keeps one translucent tone. */
  fill?: "gradient" | "solid";
}

/**
 * Volume over time: filled areas (overlapping or stacked) that rise from the
 * baseline as their lines draw in, on scroll and whenever the range changes,
 * with a snapping cursor and one tooltip for every series.
 */
export function AreaChart(props: AreaChartProps) {
  return <CartesianChart type="area" {...props} />;
}
