/**
 * Postcard, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Postcard, type PostcardProps } from './postcard'

export type PostcardOnlyProps = Omit<PostcardProps, 'showSwitcher' | 'autoplay'>

/** A two-sided postcard without the segmented face control. */
export function PostcardOnly(props: PostcardOnlyProps) {
  return <Postcard {...props} showSwitcher={false} autoplay={false} />
}
