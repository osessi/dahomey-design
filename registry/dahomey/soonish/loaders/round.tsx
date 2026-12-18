/**
 * round, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type RoundLoaderProps = Omit<LoaderProps, "name">;

/** The "round" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function RoundLoader(props: RoundLoaderProps) {
  return <Loader name="round" {...props} />;
}
