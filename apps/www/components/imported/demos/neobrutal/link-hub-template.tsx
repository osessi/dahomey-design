"use client";

/**
 * Link in bio template demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import LinkHubTemplate from "@/registry/dahomey/neobrutal/templates/link-hub-template";
import { LINK_HUB_LINKS, LINK_HUB_PROFILE } from "@/registry/dahomey/neobrutal/lib/link-hub-data";

export default function Page() {
  return (
    <main>
      <LinkHubTemplate profile={LINK_HUB_PROFILE} links={LINK_HUB_LINKS} />
    </main>
  );
}
