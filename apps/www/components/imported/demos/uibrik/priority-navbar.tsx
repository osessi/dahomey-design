"use client";

/**
 * Priority Navbar demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PriorityNavbar } from "@/registry/dahomey/uibrik/priority-navbar/priority-navbar";

const links = ["Product", "Solutions", "Pricing", "Docs", "Customers", "Changelog", "Careers", "Blog"];

export default function Preview() {
  return (
    <div style={{"maxWidth":"100%","width":960}}>
    <PriorityNavbar
      align="left"
      ctas="two"
      brand="Lagune"
      links={links}
      keepCurrent
      showCount
      moreLabel="More"
      primaryLabel="Get started"
      secondaryLabel="Sign in"
      menuLabel="Menu"
      foldCtaBelow={560}
      primaryHref="#"
      secondaryHref="#"
      maxWidth={1120}
      onNavigate={(label) => {}}
    />
    </div>
  );
}
