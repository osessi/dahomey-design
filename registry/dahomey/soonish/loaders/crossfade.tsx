/**
 * crossfade, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type CrossfadeLoaderProps = Omit<LoaderProps, "name">;

/** The "crossfade" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function CrossfadeLoader(props: CrossfadeLoaderProps) {
  return <Loader name="crossfade" {...props} />;
}
