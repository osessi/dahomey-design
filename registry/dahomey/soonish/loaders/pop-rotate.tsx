/**
 * pop-rotate, from soonish (https://soonish.rushikeshmahajan.com).
 * Copyright (c) 2026 Rushikesh Mahajan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Loader, type LoaderProps } from "..";

export type PopRotateLoaderProps = Omit<LoaderProps, "name">;

/** The "pop-rotate" loader from soonish. Accepts every <Loader /> prop except `name`. */
export function PopRotateLoader(props: PopRotateLoaderProps) {
  return <Loader name="pop-rotate" {...props} />;
}
