/**
 * Quote Reply, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { QuoteReply } from "./quote-reply";

const ana = { id: "ana", name: "Ana Ruiz", initials: "AR", avatarClassName: "bg-destructive/15 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]" };
const leo = { id: "leo", name: "Leo Brandt", initials: "LB", avatarClassName: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" };
const sam = { id: "sam", name: "Sam Okafor", initials: "SO", avatarClassName: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" };
const me = { id: "me", name: "Mara Lind", initials: "ML", avatarClassName: "bg-surface-3 text-foreground/80" };

export default function QuoteReplyDemo() {
  return (
    <QuoteReply
      currentUser={me}
      messages={[
        {
          id: "m1",
          author: ana,
          time: "9:12",
          text: "I'd drop the onboarding checklist entirely. Fewer than one in five people finish it, and the ones who do don't stick around any longer.",
        },
        {
          id: "m2",
          author: leo,
          time: "9:20",
          text: "It's still where most teams connect their calendar, though. Connected teams churn at half the rate, so I'd hate to bury that step.",
        },
        {
          id: "m3",
          author: sam,
          time: "9:24",
          text: "Could we keep only the calendar step and move everything else into empty states?",
        },
      ]}
      title="Onboarding review"
    />
  );
}
