/**
 * Accept invitation, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** Where the screen leads: replace with your routes. */
export const ROUTES = {
  /** After the account is created and the invitation accepted. */
  app: '#app',
  /** Sign in with an existing account; the invitation is accepted after it. */
  signIn: '#sign-in',
  terms: '#terms',
  privacy: '#privacy',
};

/** The shortest password the form accepts; password managers read it from `minLength` too. */
export const MIN_PASSWORD_LENGTH = 8;

/** The invitation this link opened: your server reads it from the link's token. */
export const INVITATION = {
  workspace: 'Lagune Studio',
  role: 'Editor',
  email: 'didier.odjo@lagunestudio.example',
  invitedBy: { name: 'Mariam Kouyaté', initials: 'MK' },
};
