"use client";

/**
 * Shine Text demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShineText from "@/registry/dahomey/smoothui/shine-text";

const ShineTextDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <ShineText className="font-bold text-4xl tracking-tight">
      Shipping soon
    </ShineText>
    <ShineText className="text-lg" duration={2}>
      A light sweep across the text.
    </ShineText>
  </div>
);

export default ShineTextDemo;
