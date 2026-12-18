/**
 * check-mandala, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type CheckMandalaLoaderProps = Omit<LoaderProps, "name">;

/** The "check-mandala" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function CheckMandalaLoader(props: CheckMandalaLoaderProps) {
  return <Loader name="check-mandala" {...props} />;
}
