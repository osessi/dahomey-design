"use client";

/**
 * Fizz Menu demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { FizzMenu } from "@/registry/dahomey/glint/fizz-menu";

const items = [
  { label: "Home", href: "#", color: "var(--primary)" },
  { label: "About", href: "#", color: "var(--brand-3)" },
  { label: "Projects", href: "#", color: "var(--primary)" },
  { label: "Blog", href: "#", color: "var(--destructive)" },
  { label: "Contact", href: "#", color: "var(--brand-2)" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <Title>Pop the bubble</Title>
      <FizzMenu
        items={items}
        logo={
          <span>
            bubble<span className="text-primary">.</span>
          </span>
        }
        {...p}
        position="absolute"
      />
    </>
  );
}
