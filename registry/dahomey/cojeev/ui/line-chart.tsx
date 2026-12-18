"use client";

/**
 * Line chart, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import { CartesianChart, type CartesianChartProps } from "../lib/chart-cartesian";
export type LineChartProps = CartesianChartProps & { variant?: "linear" | "smooth" | "step" };
export function LineChart({ variant = "linear", caption = "Line chart", ...props }: LineChartProps) { return <CartesianChart {...props} caption={caption} kind="line" variant={variant} />; }
