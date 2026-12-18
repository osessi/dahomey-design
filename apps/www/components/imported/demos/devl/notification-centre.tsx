"use client";

/**
 * Notification Centre demo, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { PortalContainer } from "@/registry/dahomey/devl/ui/portal-container";
import Demo from "@/registry/dahomey/devl/notification-centre/demo";

export default function Preview() {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setBox} className="relative isolate" style={{  }}>
      <PortalContainer.Provider value={box}>
        <Demo />
      </PortalContainer.Provider>
    </div>
  );
}
