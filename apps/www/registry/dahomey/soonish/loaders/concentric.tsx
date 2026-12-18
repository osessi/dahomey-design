/**
 * concentric, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type ConcentricLoaderProps = Omit<LoaderProps, "name">;

/** The "concentric" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function ConcentricLoader(props: ConcentricLoaderProps) {
  return <Loader name="concentric" {...props} />;
}
