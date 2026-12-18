/**
 * x-diagonal, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type XDiagonalLoaderProps = Omit<LoaderProps, "name">;

/** The "x-diagonal" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function XDiagonalLoader(props: XDiagonalLoaderProps) {
  return <Loader name="x-diagonal" {...props} />;
}
