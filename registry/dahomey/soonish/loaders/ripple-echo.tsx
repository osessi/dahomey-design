/**
 * ripple-echo, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type RippleEchoLoaderProps = Omit<LoaderProps, "name">;

/** The "ripple-echo" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function RippleEchoLoader(props: RippleEchoLoaderProps) {
  return <Loader name="ripple-echo" {...props} />;
}
