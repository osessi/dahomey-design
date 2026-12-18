"use client";

/**
 * Guest Morph (Motion), from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GuestMorph } from "../blocks/motion/GuestMorphBlock";
import { GUESTS } from "./guest-morph-examples/default";

/** The Motion build of the same example. */
export default function GuestMorphMotionDemo({ resetKey = 0 }: { resetKey?: number }) {
  return (
    <div className="mx-auto flex w-full justify-center p-8 md:min-h-[520px] md:items-start md:pt-16">
      <GuestMorph
        key={resetKey}
        title="Launch party"
        guests={GUESTS}
        onInvite={(email) => console.log("Invited", email)}
      />
    </div>
  );
}
