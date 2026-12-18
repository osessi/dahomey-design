/**
 * Chord, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// 048 Chord · sample data (Figma chart/048, crypto: bridged volume between 5 chains this week, $M; [from, to, v]).
import type { ChordData } from "../../plots/chord";

export const data: ChordData = {
  fmt: (v) => "$" + v + "M",
  nodes: [
    { label: "North", tok: "data/cat-2" },
    { label: "East", tok: "data/cat-3" },
    { label: "South", tok: "data/primary" },
    { label: "West", tok: "data/cat-4" },
    { label: "Centre", tok: "data/cat-5" },
  ],
  flows: [[0, 1, 210], [0, 2, 190], [1, 0, 160], [2, 0, 120], [0, 3, 95], [3, 0, 70], [1, 2, 105], [4, 0, 73], [3, 2, 144], [4, 1, 73]],
};
