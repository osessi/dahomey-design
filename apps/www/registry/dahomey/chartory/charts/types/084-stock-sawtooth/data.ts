/**
 * Stock sawtooth, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// 084 Stock level · sample data (Figma chart/084-sawtooth-stock).
import type { SawtoothData } from "../../plots/sawtooth";

export const data: SawtoothData = {
  vals: [862, 804, 760, 717, 674, 614, 552, 484, 445, 386, 346, 306, 259, 197, 149, 84, 735, 678, 638, 588, 526, 469, 410, 361, 307, 249, 198, 131, 72, 710, 650, 565, 494, 406, 324, 243, 173, 102, 31, 0, 0, 0, 646, 607, 546, 481, 438, 380, 339, 291, 250, 191, 145, 799, 758, 705, 655, 596, 539, 474],
  reorder: 300,
  max: 1200,
  ticks: ["1,200", "800", "400", "0"],
  arrivals: [16, 29, 42, 53],
  xl: { 0: "AUG 11", 30: "SEP 10", 59: "OCT 9" },
};
