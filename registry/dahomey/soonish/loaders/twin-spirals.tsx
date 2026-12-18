/**
 * twin-spirals, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type TwinSpiralsLoaderProps = Omit<LoaderProps, "name">;

/** The "twin-spirals" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function TwinSpiralsLoader(props: TwinSpiralsLoaderProps) {
  return <Loader name="twin-spirals" {...props} />;
}
