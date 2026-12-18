"use client";

/**
 * signal-room demo, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Template from "@/registry/dahomey/andromeda/examples/signal-room";

export default function Preview() {
  return (
    <div className="aic-tpl-host" style={{ width: 1440, height: 900 }}>
      <Template />
    </div>
  );
}
