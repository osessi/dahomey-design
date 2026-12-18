"use client";

/**
 * Meeting Card (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MeetingCard } from "@/registry/dahomey/watermelon/meeting-card";

export default function MeetingCardDemo() {
  return (
      <MeetingCard
        title="Product demo with FinPay"
        date="Monday, 15 Dec 2025"
        time="1:30 PM"
        duration="2:00 PM"
        meetingLink="Video call"
        notification="30 minutes before"
        participants={[
          { name: 'Ethan Carter', avatar: '/demo-media/render-djembe.webp' },
          { name: 'Lily Hayes', avatar: '/demo-media/render-hut.webp' },
          { name: 'Max Reed', avatar: '/demo-media/render-rocket.webp' }
        ]}
        description="A live walkthrough of FinPay’s product, covering core workflows, key features, and real-world use cases, with time for questions and next steps."
      />
  );
}
