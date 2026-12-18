/**
 * Gallery, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// One locale for the whole screen; swap it for the user's.
const LOCALE = 'en-US';

const number = new Intl.NumberFormat(LOCALE);
const list = new Intl.ListFormat(LOCALE, { style: 'long', type: 'conjunction' });

/** "4,820 teams", "1 team". */
export const formatTeams = (count: number) =>
  `${number.format(count)} ${count === 1 ? 'team' : 'teams'}`;

/** "Josué Wabi, Tidjani Bello and Nafissa Adjovi". */
export const formatList = (items: string[]) => list.format(items);
