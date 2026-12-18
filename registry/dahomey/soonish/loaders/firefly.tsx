/**
 * firefly, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type FireflyLoaderProps = Omit<LoaderProps, "name">;

/** The "firefly" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function FireflyLoader(props: FireflyLoaderProps) {
  return <Loader name="firefly" {...props} />;
}
