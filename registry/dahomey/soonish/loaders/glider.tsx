/**
 * glider, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type GliderLoaderProps = Omit<LoaderProps, "name">;

/** The "glider" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function GliderLoader(props: GliderLoaderProps) {
  return <Loader name="glider" {...props} />;
}
