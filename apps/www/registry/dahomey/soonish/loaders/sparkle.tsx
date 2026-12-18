/**
 * sparkle, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type SparkleLoaderProps = Omit<LoaderProps, "name">;

/** The "sparkle" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function SparkleLoader(props: SparkleLoaderProps) {
  return <Loader name="sparkle" {...props} />;
}
