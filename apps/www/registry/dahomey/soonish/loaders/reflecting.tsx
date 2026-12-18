/**
 * reflecting, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type ReflectingLoaderProps = Omit<LoaderProps, "name">;

/** The "reflecting" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function ReflectingLoader(props: ReflectingLoaderProps) {
  return <Loader name="reflecting" {...props} />;
}
