/**
 * Choose workspace, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const count = new Intl.NumberFormat('en-US');

/** "40 members · Growth": a workspace's size and plan, as plain text. */
export const workspaceFacts = ({ members, plan }: { members: number; plan: string }) =>
  `${count.format(members)} ${members === 1 ? 'member' : 'members'} · ${plan}`;
