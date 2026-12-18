"use client";

/**
 * Typewriter Text demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import TypewriterText from "@/registry/dahomey/smoothui/typewriter-text";

const Example = () => (
  <div className="flex min-h-[200px] flex-col items-center justify-center space-y-8">
    <div className="text-center">
      <div className="space-y-4">
        <div className="text-lg">
          <TypewriterText speed={100}>
            Welcome to SmoothUI! This is a typewriter effect.
          </TypewriterText>
        </div>

        <div className="text-lg">
          <TypewriterText loop={true} speed={50}>
            This text loops continuously with a faster speed.
          </TypewriterText>
        </div>

        <div className="text-muted-foreground text-sm">
          <TypewriterText speed={30}>
            Perfect for creating engaging user experiences and dynamic content.
          </TypewriterText>
        </div>
      </div>
    </div>
  </div>
);

export default Example;
