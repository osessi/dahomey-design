"use client";

/**
 * Tags (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Tags } from "@/registry/dahomey/watermelon/tags"

const tags = [
    { id: "javascript", label: "Javascript" },
    { id: "express", label: "Express" },
    { id: "vue", label: "Vue" },
    { id: "jest", label: "Jest" },
    { id: "next", label: "Next" },
    { id: "typescript", label: "Typescript" },
    { id: "redis", label: "Redis" },
    { id: "git", label: "Git" },
    { id: "knockout", label: "Knockout" },
    { id: "vite", label: "Vite" },
    { id: "cypress", label: "Cypress" },
    { id: "storybook", label: "Storybook" },
    { id: "tailwind", label: "Tailwind" },
    { id: "backbone", label: "Backbone" },
    { id: "node", label: "Node" },
];

function TagsDemo() {
    return (
        <div className="flex items-center justify-center">
            <Tags
                tags={tags}
            />
        </div>
    )
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="tags">
      <TagsDemo />
    </ScopedLayoutGroup>
  );
}
