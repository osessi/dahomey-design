/**
 * pong, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type PongLoaderProps = Omit<LoaderProps, "name">;

/** The "pong" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function PongLoader(props: PongLoaderProps) {
  return <Loader name="pong" {...props} />;
}
