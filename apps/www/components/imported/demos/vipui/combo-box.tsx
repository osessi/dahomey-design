"use client";

/**
 * Liste avec recherche demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ComboBox,
  ComboBoxContent,
  ComboBoxControl,
  ComboBoxDescription,
  ComboBoxError,
  ComboBoxInput,
  ComboBoxItem,
  ComboBoxLabel,
  ComboBoxTrigger,
} from "@/registry/dahomey/vipui/ui/combo-box";

const frameworks = [
  { id: "next", name: "Next.js", description: "React framework" },
  { id: "astro", name: "Astro", description: "Content-driven websites" },
  { id: "remix", name: "Remix", description: "Full-stack web framework" },
  {
    id: "svelte",
    name: "SvelteKit",
    description: "Svelte application framework",
  },
  { id: "vue", name: "Nuxt", description: "Vue application framework" },
];

function ComboBoxDemo() {
  return (
    <ComboBox className="w-full max-w-85">
      <ComboBoxLabel>Framework</ComboBoxLabel>
      <ComboBoxControl>
        <ComboBoxInput placeholder="Search frameworks" />
        <ComboBoxTrigger />
      </ComboBoxControl>
      <ComboBoxDescription>
        Type to filter the list, then select one.
      </ComboBoxDescription>
      <ComboBoxError />
      <ComboBoxContent>
        {frameworks.map((framework) => (
          <ComboBoxItem
            key={framework.id}
            id={framework.id}
            textValue={framework.name}
          >
            <span className="min-w-0">
              <span className="block font-medium">{framework.name}</span>
              <span className="block text-xs text-muted-foreground group-selected/item:text-accent-foreground">
                {framework.description}
              </span>
            </span>
          </ComboBoxItem>
        ))}
      </ComboBoxContent>
    </ComboBox>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Liste avec recherche</h2>
      <ComboBoxDemo />
    </>
  );
}
