/**
 * Radial hour heatmap, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// 052 Deliveries by hour · sample data (Figma chart/052, from the Figma definition, seeded values expanded).
import type { RadialHeatData } from "../../plots/radial-heat";

export const data: RadialHeatData = {
  vals: [
    [0.01, 0.08, 0.05, 0.01, 0.08, 0.12, 0.21, 0.4, 0.54, 0.64, 0.66, 0.66, 0.64, 0.63, 0.63, 0.66, 0.83, 0.9, 0.83, 0.8, 0.49, 0.29, 0.16, 0.04],
    [0.02, 0.01, 0.07, 0.03, 0.01, 0.01, 0.16, 0.33, 0.58, 0.66, 0.8, 0.65, 0.66, 0.6, 0.71, 0.75, 0.77, 0.83, 0.9, 0.83, 0.62, 0.33, 0.19, 0.06],
    [0.11, 0.02, 0.08, 0.01, 0.01, 0.11, 0.16, 0.41, 0.64, 0.77, 0.78, 0.79, 0.63, 0.65, 0.79, 0.77, 0.89, 0.83, 0.93, 0.83, 0.56, 0.43, 0.16, 0.05],
    [0.01, 0.06, 0.01, 0.01, 0.03, 0.07, 0.26, 0.37, 0.57, 0.76, 0.83, 0.71, 0.74, 0.76, 0.81, 0.83, 0.83, 0.96, 0.97, 0.92, 0.63, 0.41, 0.19, 0.06],
    [0.01, 0.01, 0.01, 0.07, 0.01, 0.15, 0.22, 0.4, 0.61, 0.74, 0.88, 0.78, 0.75, 0.66, 0.74, 0.82, 0.9, 0.96, 0.96, 0.89, 0.66, 0.44, 0.21, 0.15],
    [0.01, 0.06, 0.03, 0.01, 0.01, 0.06, 0.1, 0.17, 0.29, 0.27, 0.35, 0.34, 0.22, 0.25, 0.28, 0.35, 0.34, 0.42, 0.42, 0.34, 0.19, 0.14, 0.08, 0.09],
    [0.01, 0.03, 0.01, 0, 0.01, 0.01, 0.13, 0.14, 0.2, 0.26, 0.37, 0.27, 0.24, 0.24, 0.26, 0.28, 0.34, 0.36, 0.4, 0.34, 0.2, 0.17, 0.06, 0.04]
  ],
  center: [
    ["Label/Caps", "MON", "label"],
    ["Label/Caps", "INSIDE", "label"]
  ],
  rows: [
    { label: "Peak slot", text: "Thu 18:00" },
    { label: "Quietest", text: "Sun 03:00" },
    { label: "Weekend", text: "14%", pct: "OF VOLUME" }
  ]
};
