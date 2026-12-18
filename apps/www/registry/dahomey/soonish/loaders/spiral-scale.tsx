/**
 * spiral-scale, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type SpiralScaleLoaderProps = Omit<LoaderProps, "name">;

/** The "spiral-scale" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function SpiralScaleLoader(props: SpiralScaleLoaderProps) {
  return <Loader name="spiral-scale" {...props} />;
}
