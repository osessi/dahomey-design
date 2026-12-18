/**
 * scale-diag, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type ScaleDiagLoaderProps = Omit<LoaderProps, "name">;

/** The "scale-diag" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function ScaleDiagLoader(props: ScaleDiagLoaderProps) {
  return <Loader name="scale-diag" {...props} />;
}
