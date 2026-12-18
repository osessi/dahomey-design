/**
 * Postcard, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Postcard, type PostcardProps } from './postcard'

export type DefaultPostcardProps = Omit<PostcardProps, 'variant' | 'autoplay'>

/** A surfaced postcard whose paper is visible before hover. */
export function DefaultPostcard(props: DefaultPostcardProps) {
  return <Postcard {...props} variant="subtle" autoplay={false} />
}
