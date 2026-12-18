"use client";

/**
 * Pantograph demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Pantograph } from "@/registry/dahomey/crucible/pantograph";

function LinkList(
  links: { label: string; hint: string }[]
): React.ReactNode {
  return (
    <ul className="grid w-max min-w-52 gap-0.5">
      {links.map((l) => (
        <li key={l.label}>
          <a
            href="#"
            className="group/link flex flex-col rounded-lg px-3 py-2 transition-colors hover:bg-foreground/6 focus-visible:bg-foreground/6 focus-visible:outline-none"
          >
            <span className="text-sm font-medium text-foreground/85 transition-colors group-hover/link:text-foreground">
              {l.label}
            </span>
            <span className="text-xs text-foreground/45">{l.hint}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const ITEMS = [
  {
    value: "products",
    label: "Products",
    content: LinkList([
      { label: "Overview", hint: "The whole platform at a glance" },
      { label: "Automation", hint: "Rules that run themselves" },
      { label: "Insights", hint: "Live dashboards and reports" },
    ]),
  },
  {
    value: "pricing",
    label: "Pricing",
    content: LinkList([
      { label: "Plans", hint: "Pick a tier that fits" },
      { label: "Enterprise", hint: "Volume, SSO, and support" },
    ]),
  },
  {
    value: "company",
    label: "Company",
    content: LinkList([
      { label: "About", hint: "Who we are" },
      { label: "Careers", hint: "Join the team" },
      { label: "Blog", hint: "News and writing" },
      { label: "Contact", hint: "Talk to us" },
    ]),
  },
];

export default function PantographDemo() {
  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full flex-col items-center justify-start gap-8 overflow-hidden rounded-xl bg-surface-1 px-6 pt-16">
      <div className="relative z-10 flex flex-col items-center gap-8">
        <Pantograph items={ITEMS} />
        <p className="text-center text-sm text-muted-foreground">
          Hover the menu — move between items and the panel morphs across.
        </p>
      </div>
    </div>
  );
}
