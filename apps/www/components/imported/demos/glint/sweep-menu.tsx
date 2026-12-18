"use client";

/**
 * Sweep Menu demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { SweepMenu } from "@/registry/dahomey/glint/sweep-menu";

const items = [
  { label: "Work", href: "#work" },
  { label: "Studio", href: "#studio" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
];
const socials = [
  { label: "Instagram", href: "#instagram" },
  { label: "Dribbble", href: "#dribbble" },
  { label: "LinkedIn", href: "#linkedin" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <Title>Open the menu</Title>
      <SweepMenu
        items={items}
        socials={socials}
        logo={
          <span>
            forma<span style={{ color: "var(--brand-3)" }}>.</span>
          </span>
        }
        {...p}
        position="absolute"
      />
    </>
  );
}
