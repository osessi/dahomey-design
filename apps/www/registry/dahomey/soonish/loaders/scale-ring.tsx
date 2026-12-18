/**
 * scale-ring, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type ScaleRingLoaderProps = Omit<LoaderProps, "name">;

/** The "scale-ring" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function ScaleRingLoader(props: ScaleRingLoaderProps) {
  return <Loader name="scale-ring" {...props} />;
}
