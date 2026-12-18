"use client";

/**
 * Area chart, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import { CartesianChart, type CartesianChartProps } from "../lib/chart-cartesian";
export type AreaChartProps = CartesianChartProps & { variant?: "linear" | "step" | "stacked" };
export function AreaChart({ variant = "linear", caption = "Area chart", ...props }: AreaChartProps) { return <CartesianChart {...props} caption={caption} kind="area" variant={variant} />; }
