"use client";

/**
 * Magic Rings, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/magic-rings.css";
import * as React from "react";
import { ReferenceField, type ReferenceFieldProps } from "../lib/reference-field";
export type MagicRingsProps = ReferenceFieldProps;
/** Concentric open rings expand through the Cojeev palette. */
export function MagicRings(props: MagicRingsProps) {
  return <ReferenceField {...props} kind="magic-rings" />;
}
