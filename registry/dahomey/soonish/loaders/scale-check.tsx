/**
 * scale-check, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type ScaleCheckLoaderProps = Omit<LoaderProps, "name">;

/** The "scale-check" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function ScaleCheckLoader(props: ScaleCheckLoaderProps) {
  return <Loader name="scale-check" {...props} />;
}
