"use client";

/**
 * Flex Navbar demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Bookmark, Compass, House, MessageCircle, User } from "lucide-react";
import { FlexNavbar } from "@/registry/dahomey/glint/flex-navbar";

const items = [
  { label: "Home", icon: <House />, color: "var(--brand-2)" },
  { label: "Explore", icon: <Compass />, color: "var(--brand-3)" },
  { label: "Saved", icon: <Bookmark />, color: "var(--primary)" },
  { label: "Messages", icon: <MessageCircle />, color: "var(--brand-3)" },
  { label: "Profile", icon: <User />, color: "var(--brand-2)" },
];

export default function Demo(p: Record<string, unknown>) {
  return <FlexNavbar items={items} {...p} />;
}
