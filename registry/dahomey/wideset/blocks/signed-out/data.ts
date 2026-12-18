/**
 * Signed out, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { AvatarColor } from '../../ui/avatar/Avatar.colors';

/** Where the screen leads: replace with your routes. */
export const ROUTES = {
  /** After continuing as one of the accounts below. */
  app: '#app',
  signIn: '#sign-in',
  signUp: '#sign-up',
};

export type Account = {
  id: string;
  name: string;
  email: string;
  initials: string;
  /** Pinned, so a person keeps the avatar colour the app's sidebar gives them. */
  color: AvatarColor;
};

/**
 * Accounts still signed in on this device: your server reads them from the device's sessions.
 * Mariam Ouédraogo just signed out, so hers is not among them; the admin account is the second one
 * the account menu lists on her browser.
 */
export const ACCOUNTS: Account[] = [
  {
    id: 'admin',
    name: 'Lagune Studio admin',
    email: 'admin@lagunestudio.example',
    initials: 'LA',
    color: 'purple',
  },
  {
    id: 'josue',
    name: 'Josué Wabi',
    email: 'josue@lagunestudio.example',
    initials: 'JW',
    color: 'blue',
  },
];
