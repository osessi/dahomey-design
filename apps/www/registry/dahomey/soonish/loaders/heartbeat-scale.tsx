/**
 * heartbeat-scale, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type HeartbeatScaleLoaderProps = Omit<LoaderProps, "name">;

/** The "heartbeat-scale" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function HeartbeatScaleLoader(props: HeartbeatScaleLoaderProps) {
  return <Loader name="heartbeat-scale" {...props} />;
}
