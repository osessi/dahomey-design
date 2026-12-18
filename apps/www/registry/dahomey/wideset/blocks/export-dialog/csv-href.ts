/**
 * Export dialog, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/**
 * A CSV file as a link's target, the way a spreadsheet opens it: every cell quoted, quotes inside
 * doubled. With `download` on the link the browser saves it; nothing is sent anywhere. A real
 * screen links to the file on the server instead.
 */
export const csvHref = (rows: (string | number)[][]) =>
  `data:text/csv;charset=utf-8,${encodeURIComponent(
    rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n'),
  )}`;
