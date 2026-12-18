/**
 * pulse-beat, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type PulseBeatLoaderProps = Omit<LoaderProps, "name">;

/** The "pulse-beat" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function PulseBeatLoader(props: PulseBeatLoaderProps) {
  return <Loader name="pulse-beat" {...props} />;
}
