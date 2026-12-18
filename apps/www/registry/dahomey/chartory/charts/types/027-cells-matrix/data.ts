/**
 * Cells matrix, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// SPDX-License-Identifier: MIT · Copyright (c) 2026 BEY AGENCY LTD · Chartory, usechartory.com
// 027 Cells matrix · sample data (Figma chart/027, AI: prompt clusters by request size (rows, tokens) × topic
// (16 columns), last 7 days; strong = dense cells, track = unclustered outliers; the crosshair marks a busy cell).
import type { MatrixData } from "../../plots/matrix";

export const data: MatrixData = {
  rows: ["16K", "8K", "4K", "2K", "1K", "512", "256", "128"],
  ncols: 16,
  cells: [
    [0, 0, "data/cat-2", true],
    [0, 1, "data/cat-2", true],
    [0, 3, "data/cat-2", false],
    [0, 4, "data/cat-2", true],
    [1, 0, "data/cat-2", true],
    [1, 1, "data/cat-2", true],
    [1, 2, "data/cat-2", false],
    [1, 4, "data/cat-2", true],
    [2, 0, "data/cat-2", false],
    [2, 1, "data/cat-2", false],
    [2, 2, "data/cat-2", true],
    [2, 3, "data/cat-2", false],
    [2, 4, "data/cat-2", true],
    [3, 0, "data/cat-2", false],
    [3, 1, "data/cat-2", true],
    [3, 3, "data/cat-2", true],
    [3, 4, "data/cat-2", false],
    [2, 5, "data/cat-3", false],
    [2, 6, "data/cat-3", false],
    [3, 5, "data/cat-3", true],
    [4, 7, "data/cat-3", true],
    [4, 8, "data/cat-3", true],
    [5, 7, "data/cat-3", false],
    [5, 8, "data/cat-3", false],
    [4, 10, "data/cat-6", false],
    [4, 11, "data/cat-6", false],
    [4, 12, "data/cat-6", false],
    [5, 10, "data/cat-6", false],
    [5, 11, "data/cat-6", true],
    [5, 12, "data/cat-6", true],
    [6, 10, "data/cat-6", true],
    [6, 11, "data/cat-6", true],
    [6, 12, "data/cat-6", true],
    [7, 9, "data/cat-6", true],
    [7, 10, "data/cat-6", false],
    [7, 12, "data/cat-6", false],
    [5, 15, "data/cat-5", true],
    [6, 14, "data/cat-5", false],
    [6, 15, "data/cat-5", false],
    [7, 13, "data/cat-5", false],
    [7, 14, "data/cat-5", false],
    [7, 15, "data/cat-5", true],
    [6, 1, "data/track", true],
    [7, 2, "data/track", true],
    [1, 9, "data/track", true],
    [2, 13, "data/track", true],
    [0, 11, "data/track", true],
    [7, 6, "data/track", true],
    [3, 6, "data/cat-3", true],
  ],
  cross: { r: 3, c: 6, text: "1,284 REQ" },
};
