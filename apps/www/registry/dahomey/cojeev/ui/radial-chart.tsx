"use client";

/**
 * Radial chart, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import { CircularChart, type CircularChartProps } from "../lib/chart-circular";
export type RadialChartProps = CircularChartProps & { variant?: "full" | "semicircle"; max?: number };
export function RadialChart({ variant = "full", caption = "Radial chart", ...props }: RadialChartProps) { return <CircularChart {...props} caption={caption} kind="radial" variant={variant} />; }
