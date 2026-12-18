/**
 * scale-pop, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type ScalePopLoaderProps = Omit<LoaderProps, "name">;

/** The "scale-pop" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function ScalePopLoader(props: ScalePopLoaderProps) {
  return <Loader name="scale-pop" {...props} />;
}
