/**
 * consolidating, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type ConsolidatingLoaderProps = Omit<LoaderProps, "name">;

/** The "consolidating" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function ConsolidatingLoader(props: ConsolidatingLoaderProps) {
  return <Loader name="consolidating" {...props} />;
}
