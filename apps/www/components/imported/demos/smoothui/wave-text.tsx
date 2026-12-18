"use client";

/**
 * Wave Text demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import WaveText from "@/registry/dahomey/smoothui/wave-text";

const Example = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center space-y-8">
    <div className="space-y-4 text-center">
      <div className="space-y-6">
        <div className="font-bold text-3xl">
          <WaveText amplitude={12} duration={1.0} staggerDelay={0.04}>
            SmoothUI Components
          </WaveText>
        </div>

        <div className="text-xl">
          <WaveText amplitude={8} duration={1.2} staggerDelay={0.05}>
            Beautiful animations made easy
          </WaveText>
        </div>

        <div className="text-muted-foreground text-lg">
          <WaveText amplitude={6} duration={1.4} staggerDelay={0.06}>
            Smooth wave animations for your text!
          </WaveText>
        </div>
      </div>
    </div>
  </div>
);

export default Example;
