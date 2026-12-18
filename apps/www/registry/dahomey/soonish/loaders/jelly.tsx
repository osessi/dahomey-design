/**
 * jelly, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type JellyLoaderProps = Omit<LoaderProps, "name">;

/** The "jelly" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function JellyLoader(props: JellyLoaderProps) {
  return <Loader name="jelly" {...props} />;
}
