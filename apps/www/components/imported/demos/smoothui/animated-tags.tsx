"use client";

/**
 * Animated Tags demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import AnimatedTags from "@/registry/dahomey/smoothui/animated-tags";
import { useState } from "react";

const Example = () => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <AnimatedTags
        initialTags={[
          "react",
          "typescript",
          "tailwindcss",
          "nextjs",
          "framer-motion",
          "shadcn",
        ]}
        onChange={setSelectedTags}
        selectedTags={selectedTags}
      />
    </div>
  );
};

export default Example;
