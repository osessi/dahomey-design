/**
 * diamond-mandala, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type DiamondMandalaLoaderProps = Omit<LoaderProps, "name">;

/** The "diamond-mandala" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function DiamondMandalaLoader(props: DiamondMandalaLoaderProps) {
  return <Loader name="diamond-mandala" {...props} />;
}
