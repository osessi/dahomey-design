'use client';

/**
 * Accept invitation, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AuthCard } from './auth-card';
import { ROUTES } from './data';
import { InviteForm } from './invite-form';

/**
 * Accept an invitation, Inset direction with no navigation: the sign-up card, opened from an
 * invitation, with the inviter, the workspace and the role above the form.
 */
export default function AcceptInvite() {
  return (
    <section className="ws-block-utility bg-ws-static-background p-ws-12 flex min-h-full items-center justify-center">
      <AuthCard
        other={{ href: ROUTES.signIn, label: 'Sign in' }}
        className="w-full max-w-[38.75rem]"
      >
        <InviteForm />
      </AuthCard>
    </section>
  );
}
