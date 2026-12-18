"use client";

/**
 * Action Swap Blur, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ActionSwapButton,
  ActionSwapIcon,
  ActionSwapText,
  type ActionSwapButtonProps,
  type ActionSwapIconProps,
  type ActionSwapTextProps,
} from "./action-swap";

export type {
  ActionSwapButtonSize,
  ActionSwapButtonVariant,
  ActionSwapItem,
} from "./action-swap";

export type ActionSwapBlurButtonProps = Omit<ActionSwapButtonProps, "animation">;
export type ActionSwapBlurTextProps = Omit<ActionSwapTextProps, "animation">;
export type ActionSwapBlurIconProps = Omit<ActionSwapIconProps, "animation">;

export function ActionSwapBlurButton(props: ActionSwapBlurButtonProps) {
  return <ActionSwapButton {...props} animation="blur" />;
}

export function ActionSwapBlurText(props: ActionSwapBlurTextProps) {
  return <ActionSwapText {...props} animation="blur" />;
}

export function ActionSwapBlurIcon(props: ActionSwapBlurIconProps) {
  return <ActionSwapIcon {...props} animation="blur" />;
}
