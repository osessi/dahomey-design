"use client";

/**
 * Collapsing Breadcrumb demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { House as IconHome } from "lucide-react";
import { CollapsingBreadcrumb } from "@/registry/dahomey/uibrik/collapsing-breadcrumb/collapsing-breadcrumb";

const items = [
  { label: "Home", href: "#", icon: <IconHome strokeWidth={1.75} /> },
  { label: "Lagune Studio", href: "#" },
  // …4 more
];

export default function Preview() {
  return (
    <>
    <CollapsingBreadcrumb
      items={items}
      expandOn="hover"
      maxVisible={0}
      separator="chevron"
      linkAs="a"
      label="Breadcrumb"
    />
    </>
  );
}
