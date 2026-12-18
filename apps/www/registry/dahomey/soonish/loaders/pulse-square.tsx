/**
 * pulse-square, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type PulseSquareLoaderProps = Omit<LoaderProps, "name">;

/** The "pulse-square" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function PulseSquareLoader(props: PulseSquareLoaderProps) {
  return <Loader name="pulse-square" {...props} />;
}
