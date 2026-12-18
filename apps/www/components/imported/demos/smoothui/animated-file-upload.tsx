"use client";

/**
 * Animated File Upload demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import AnimatedFileUpload from "@/registry/dahomey/smoothui/animated-file-upload";

export default function AnimatedFileUploadDemo() {
  return (
    <div className="mx-auto w-full max-w-md p-4">
      <AnimatedFileUpload
        accept="image/*,.pdf,.doc,.docx"
        maxSize={10 * 1024 * 1024}
        onFilesSelected={() => {}}
      />
    </div>
  );
}
