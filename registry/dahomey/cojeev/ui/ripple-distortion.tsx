"use client";

/**
 * Ripple Distortion, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/ripple-distortion.css";
import * as React from "react";
import { ReferenceField, type ReferenceFieldProps } from "../lib/reference-field";
export type RippleDistortionProps = ReferenceFieldProps;
/** Expanding waves displace a texture through a triangulated surface. */
export function RippleDistortion(props: RippleDistortionProps) {
  return <ReferenceField {...props} kind="ripple-distortion" />;
}
