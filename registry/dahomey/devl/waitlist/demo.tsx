"use client";

/**
 * Waitlist, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useRef, useState } from "react";
import { Waitlist, type WaitlistReferral } from "./waitlist";

const FRIENDS: WaitlistReferral[] = [
  { id: "r1", name: "Noor Haddad", tone: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" },
  { id: "r2", name: "Felix Brandt", tone: "bg-destructive/15 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]" },
  { id: "r3", name: "Aiko Tanaka", tone: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" },
];

export default function WaitlistDemo() {
  const [referrals, setReferrals] = useState<WaitlistReferral[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return (
    <div className="px-4 py-12 sm:px-8 sm:py-16">
      <Waitlist
        defaultEmail="sam@northpaw.studio"
        onJoin={async () => {
          await new Promise((r) => setTimeout(r, 900));
          FRIENDS.forEach((f, i) => {
            timers.current.push(setTimeout(() => setReferrals((list) => [...list, f]), 3000 + i * 2800));
          });
          return { position: 2481, total: 6213, link: "parcel.so/r/sam-k4f9" };
        }}
        referrals={referrals}
        spotsPerReferral={250}
      />
    </div>
  );
}
