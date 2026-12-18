"use client";

/**
 * svg-ripple-effect demo, from Eldora UI (https://www.eldoraui.site).
 * Copyright (c) Mudunuri Bhaskara Karthikeya Varma. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SvgRippleEffect from "@/registry/dahomey/eldoraui/svg-ripple-effect"

export function SvgRippleEffectDemo() {
  return (
    <div className="bg-background relative mx-auto h-[300px] w-[300px] overflow-hidden rounded-lg border">
      <SvgRippleEffect
        transition={{
          duration: 0.75,
          repeat: Infinity,
          repeatDelay: 1.25,
        }}
        fade={["top", "bottom"]}
        image="/demo-media/avatars/bot-kinetic.webp"
      />
    </div>
  )
}

export default SvgRippleEffectDemo;
