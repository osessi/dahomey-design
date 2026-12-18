"use client";

/**
 * Setup Checklist demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SetupChecklist } from "@/registry/dahomey/uibrik/setup-checklist/setup-checklist";

const tasks = [
  { id: "project", title: "Create a project", description: "Name it and pick a region", action: { label: "Create" } },
  { id: "team", title: "Invite your team", description: "Add people by email or link", action: { label: "Invite" } },
  // …3 more
];

export default function Preview() {
  return (
    <>
    <SetupChecklist
      title="Get started"
      doneTitle="You're all set"
      duration={0.6}
      tasks={tasks}
      defaultValue={["project"]}
      doneDescription="Everything is ready to go."
      onComplete={() => {}}
    />
    </>
  );
}
