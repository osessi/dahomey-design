'use client';

/**
 * Signed out, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AuthCard } from './auth-card';
import { ROUTES } from './data';
import { SignedOutNotice } from './signed-out-notice';

/**
 * Signed out, Inset direction with no navigation: the sign-in card after signing out, with the
 * accounts still signed in on this device and the way to sign in again.
 */
export default function SignedOut() {
  return (
    <section className="ws-block-utility bg-ws-static-background p-ws-12 flex min-h-full items-center justify-center">
      <AuthCard
        other={{ href: ROUTES.signUp, label: 'Create account' }}
        className="w-full max-w-[38.75rem]"
      >
        <SignedOutNotice />
      </AuthCard>
    </section>
  );
}
