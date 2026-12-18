/**
 * scale-ripple, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type ScaleRippleLoaderProps = Omit<LoaderProps, "name">;

/** The "scale-ripple" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function ScaleRippleLoader(props: ScaleRippleLoaderProps) {
  return <Loader name="scale-ripple" {...props} />;
}
