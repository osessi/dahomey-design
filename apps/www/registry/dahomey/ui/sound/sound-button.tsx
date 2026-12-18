"use client";

/*
 * A button that plays a sound when it is used: on press (pointer down, so the
 * sound lands with the finger, or Enter and Space from the keyboard), on click,
 * or on hover. It follows the global volume and mute of <SoundProvider>.
 *
 *   <SoundButton sound={click001Sound} onClick={save}>Enregistrer</SoundButton>
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import type { SoundAsset } from "./sound-engine";
import { useSound, type UseSoundOptions } from "./use-sound";

export type SoundButtonProps = React.ComponentProps<"button"> & {
  sound: SoundAsset;
  /** When the sound plays. Default "press". */
  trigger?: "press" | "click" | "hover";
  /** A sprite segment to play instead of the whole file. */
  spriteId?: string;
  /** Options of the sound: volume, playbackRate, sprite… */
  soundOptions?: UseSoundOptions;
  variant?: "soft" | "primary" | "ghost";
  size?: "sm" | "md" | "icon";
};

const VARIANTS = {
  soft: "bg-[var(--surface-2,var(--secondary))] text-foreground hover:bg-[var(--surface-3,var(--accent))]",
  primary: "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]",
  ghost: "bg-transparent text-foreground hover:bg-[var(--surface-2,var(--accent))]",
} as const;

const SIZES = {
  sm: "h-8 gap-1.5 rounded-md px-3 text-[13px]",
  md: "h-9 gap-2 rounded-lg px-3.5 text-sm",
  icon: "size-9 rounded-lg",
} as const;

export function SoundButton({
  sound,
  trigger = "press",
  spriteId,
  soundOptions,
  variant = "soft",
  size = "md",
  className,
  onPointerDown,
  onClick,
  onPointerEnter,
  disabled,
  ...props
}: SoundButtonProps) {
  const [play, { isPlaying }] = useSound(sound, soundOptions);
  const fire = () => {
    void (spriteId ? play(spriteId) : play()).catch(() => {});
  };
  return (
    <button
      type="button"
      data-slot="sound-button"
      data-playing={isPlaying ? "" : undefined}
      disabled={disabled}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (trigger === "press" && !event.defaultPrevented && event.button === 0) fire();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // A click from the keyboard has no pointer down before it (detail 0).
        if (trigger === "click" || (trigger === "press" && event.detail === 0)) fire();
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (trigger === "hover" && event.pointerType === "mouse") fire();
      }}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center font-medium whitespace-nowrap outline-none select-none",
        "transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}
