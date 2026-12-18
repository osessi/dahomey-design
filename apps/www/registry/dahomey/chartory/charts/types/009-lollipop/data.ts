/**
 * Lollipop, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// 009 Lollipop · sample data (Figma chart/009-lollipop, fintech: new deposits in October by region, $K).
import type { LollipopData } from "../../plots/lollipop";

export const data: LollipopData = {
  max: 650,
  rows: [
    ["East", 478, "data/cat-2", "$478K"],
    ["Midwest", 386, "data/cat-4", "$386K"],
    ["South", 596, "data/cat-3", "$596K"],
    ["West", 174, "data/cat-9", "$174K"],
  ],
};
