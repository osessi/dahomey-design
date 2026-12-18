"use client";

/**
 * Toast demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SmoothButton from "@/registry/dahomey/smoothui/smooth-button";
import Toaster, { toast } from "@/registry/dahomey/smoothui/toast";

const SAVE_DELAY_MS = 1400;

const FeaturesDemo = () => (
  <Toaster>
    <div className="flex flex-wrap items-center justify-center gap-3 p-8">
      <SmoothButton
        onClick={() =>
          toast({
            description: "Your changes are live.",
            title: "Saved",
          })
        }
        type="button"
        variant="outline"
      >
        Show toast
      </SmoothButton>
      <SmoothButton
        onClick={() =>
          toast.error("Upload failed", {
            description: "The file is larger than 10 MB.",
          })
        }
        type="button"
        variant="outline"
      >
        Error
      </SmoothButton>
      <SmoothButton
        onClick={() =>
          toast.promise(
            new Promise<void>((resolve) => setTimeout(resolve, SAVE_DELAY_MS)),
            {
              error: "Could not save",
              loading: "Saving…",
              success: "Saved",
            }
          )
        }
        type="button"
        variant="outline"
      >
        Promise
      </SmoothButton>
    </div>
  </Toaster>
);

export const demoScenes = {
  Features: FeaturesDemo,
};

export default function ToastDemo() {
  return <FeaturesDemo />;
}
