/**
 * Punch card, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// 086 API calls by hour · sample data (Figma chart/086-punch-card-api).
import type { PunchCardData } from "../../plots/punch-card";

export const data: PunchCardData = {
  rows: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
  vals: [[9, 7, 5, 5, 7, 10, 31, 52, 89, 113, 102, 78, 73, 69, 111, 103, 80, 59, 54, 36, 25, 21, 16, 13], [9, 7, 4, 4, 7, 14, 35, 62, 78, 98, 115, 93, 71, 74, 107, 104, 91, 84, 45, 37, 29, 22, 22, 13], [9, 6, 4, 4, 7, 10, 31, 49, 94, 85, 116, 94, 71, 76, 85, 100, 78, 72, 59, 37, 32, 26, 20, 14], [9, 5, 4, 4, 6, 14, 31, 55, 90, 91, 82, 74, 79, 72, 95, 108, 87, 74, 52, 43, 27, 21, 21, 14], [9, 7, 4, 3, 5, 12, 30, 54, 74, 77, 102, 92, 82, 76, 100, 107, 89, 62, 55, 39, 30, 28, 18, 14], [3, 2, 1, 1, 2, 4, 9, 20, 25, 36, 30, 38, 28, 26, 30, 34, 26, 23, 18, 15, 12, 10, 7, 4], [4, 2, 1, 1, 2, 4, 11, 15, 30, 28, 34, 38, 30, 27, 28, 35, 35, 25, 18, 12, 12, 9, 5, 4]],
  xl: { 0: "00", 6: "06", 12: "12", 18: "18", 23: "23" },
};
