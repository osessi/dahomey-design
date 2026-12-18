/**
 * star-burst, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type StarBurstLoaderProps = Omit<LoaderProps, "name">;

/** The "star-burst" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function StarBurstLoader(props: StarBurstLoaderProps) {
  return <Loader name="star-burst" {...props} />;
}
