"use client";

/**
 * Folder FAQ demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FolderFaq } from "@/registry/dahomey/uibrik/folder-faq/folder-faq";

const items = [
  { label: "Start", question: "What do I get with a free account?", answer: "Every component, the source for each one, and updates as new ones land. Pro adds the full templates and priority support." },
  { label: "Install", question: "How do I add a component to my project?", answer: "Copy the file into your codebase, or run the add command from its page. Components only depend on Motion and Tailwind." },
  // …4 more
];

export default function Preview() {
  return (
    <>
    <FolderFaq
      items={items}
      tabLayout="cascade"
      peek={64}
      tabWidth={132}
      lift={6}
      radius={16}
      sheet
      ruled
      size="md"
      defaultOpen={0}
    />
    </>
  );
}
