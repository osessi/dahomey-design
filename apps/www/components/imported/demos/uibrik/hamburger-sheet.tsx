"use client";

/**
 * Hamburger Sheet demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { House as IconHomeFilled, Mail as IconMailFilled } from "lucide-react";
import { HamburgerSheet } from "@/registry/dahomey/uibrik/hamburger-sheet/hamburger-sheet";

const items = [
  { label: "Home", icon: <IconHomeFilled size={16} /> },
  { label: "Inbox", icon: <IconMailFilled size={16} />, hint: "12" },
  // …3 more
];

export default function Preview() {
  return (
    <>
    <HamburgerSheet
      items={items}
      align="end"
      width={240}
      size={40}
      rowHeight={40}
      stagger={0.03}
      duration={0.45}
      radius={16}
      title=""
      closeOnSelect
      defaultOpen={false}
      label="Menu"
    />
    </>
  );
}
