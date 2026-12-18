"use client";

/**
 * Button Copy demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ButtonCopy from "@/registry/dahomey/smoothui/button-copy";

const Example = () => {
  const handleCopy = async () => {
    // Simulate async copy operation
    await navigator.clipboard.writeText("Hello from SmoothUI!");
  };

  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <ButtonCopy duration={2000} loadingDuration={1000} onCopy={handleCopy} />
    </div>
  );
};

export default Example;
