"use client";

/**
 * Drop Nav demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DropNav } from "@/registry/dahomey/glint/drop-nav";

const items = [
  {
    label: "About",
    bgColor: "var(--foreground)",
    textColor: "var(--background)",
    links: [
      { label: "Company", href: "#" },
      { label: "Careers", href: "#" },
    ],
  },
  {
    label: "Projects",
    bgColor: "var(--brand-2)",
    textColor: "var(--background)",
    links: [
      { label: "Featured", href: "#" },
      { label: "Case studies", href: "#" },
    ],
  },
  {
    label: "Contact",
    bgColor: "var(--brand-3)",
    textColor: "var(--brand-3)",
    links: [
      { label: "Email", href: "#" },
      { label: "Twitter", href: "#" },
      { label: "LinkedIn", href: "#" },
    ],
  },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-x-0 top-8 flex justify-center px-4">
      <div className="w-full max-w-3xl">
        <DropNav
          items={items}
          logo={
            <span>
              nova<span className="text-primary">*</span>
            </span>
          }
          {...p}
        />
      </div>
    </div>
  );
}
