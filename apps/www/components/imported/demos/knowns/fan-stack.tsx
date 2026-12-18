"use client";

/**
 * Fan Stack demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FanStack } from "@/registry/dahomey/knowns/fan-stack";
import { RENDERS } from "./_kit";

export default function Demo() {
  return (
    <div className="grid h-[320px] w-[520px] place-items-center">
      <FanStack spread={36} gap={56} className="h-60 w-44" cardClassName="rounded-xl bg-surface-3" label="Objets de la collection 3D">
        {RENDERS.map((src) => (
          <img key={src} src={src} alt="" className="size-full object-cover" />
        ))}
      </FanStack>
    </div>
  );
}
