"use client";

/**
 * Pie chart, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import { CircularChart, type CircularChartProps } from "../lib/chart-circular";
export type PieChartProps = CircularChartProps & { variant?: "pie" | "donut" };
export function PieChart({ variant = "pie", caption = "Pie chart", ...props }: PieChartProps) { return <CircularChart {...props} caption={caption} kind="pie" variant={variant} />; }
