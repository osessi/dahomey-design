/**
 * domino, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type DominoLoaderProps = Omit<LoaderProps, "name">;

/** The "domino" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function DominoLoader(props: DominoLoaderProps) {
  return <Loader name="domino" {...props} />;
}
