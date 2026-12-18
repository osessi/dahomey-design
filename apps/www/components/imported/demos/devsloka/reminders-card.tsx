"use client";

/**
 * Reminders Card demo, from Devsloka UI (https://ui.devsloka.in).
 * Copyright (c) 2025 devsloka. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RemindersCard } from "@/registry/dahomey/devsloka/ui/reminders-card";

export default function RemindersCardDemo() {
  return (
    <RemindersCard
      title="Atelier Lagune"
      listTitle="Ship list for today"
      defaultReminders={[
        { id: "profile-card", label: "Ship the Profile Card.", done: true },
        { id: "review-pr", label: "Review open pull requests.", done: true },
        { id: "post-x", label: "Post the launch notes.", done: true },
        { id: "previews", label: "Regenerate component previews.", done: false },
        { id: "changelog", label: "Update the public changelog.", done: false },
      ]}
    />
  );
}
