/**
 * Split Sign-up, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SplitSignUp } from "./split-sign-up";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function SplitSignUpDemo() {
  return (
    <div className="px-4 py-10 sm:px-8 sm:py-14">
      <SplitSignUp
        checkEmail={async (email) => {
          await wait(700);
          return email.toLowerCase() === "ada@harborline.co";
        }}
        onSubmit={() => wait(1100)}
        quotes={[
          {
            quote: "We moved bookings, waitlists and reminders into Tidewell in an afternoon. No-shows dropped by a third in the first month.",
            name: "Priya Raman",
            role: "Owner, Saltgrass Kitchen",
            tone: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
          },
          {
            quote: "Our hosts stopped juggling three tabs. The floor plan view alone paid for the year.",
            name: "Tomás Ferreira",
            role: "GM, Little Harbour",
            tone: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
          },
          {
            quote: "Setup took twenty minutes and the weekly report is the first email I open on Mondays.",
            name: "Hana Okafor",
            role: "Operations, Driftwood Group",
            tone: "bg-brand-3/15 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
          },
        ]}
      />
    </div>
  );
}
