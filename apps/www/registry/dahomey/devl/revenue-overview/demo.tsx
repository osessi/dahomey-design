/**
 * Revenue Story, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RevenueStory } from "./revenue-overview";

export default function RevenueStoryDemo() {
  return (
    <RevenueStory
      defaultRange="30d"
      store={{ name: "Fernwood Goods", plan: "Growth plan" }}
      user={{ name: "Ines Moreau", email: "ines@fernwood.shop" }}
    />
  );
}
