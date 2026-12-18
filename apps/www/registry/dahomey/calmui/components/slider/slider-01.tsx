/**
 * Default Slider, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from "@/lib/utils";
import { Slider } from "../../primitives/slider";

type SliderProps = React.ComponentProps<typeof Slider>;

export default function SliderDemo({ className, ...props }: SliderProps) {
  return (
    <Slider
      className={cn("max-w-sm", className)}
      defaultValue={[50]}
      max={100}
      step={1}
      {...props}
    />
  );
}
