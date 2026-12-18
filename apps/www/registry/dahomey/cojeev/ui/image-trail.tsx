"use client";

/**
 * Image Trail, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/image-trail.css";
import * as React from "react";
import { ReferenceField, type ReferenceFieldProps } from "../lib/reference-field";
export type ImageTrailProps = ReferenceFieldProps;
/** Distance-triggered image impressions fade behind the pointer. */
export function ImageTrail(props: ImageTrailProps) {
  return <ReferenceField {...props} kind="image-trail" />;
}
