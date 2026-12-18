"use client";

/**
 * Strands, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/strands.css";
import * as React from "react";
import { ReferenceField, type ReferenceFieldProps } from "../lib/reference-field";
export type StrandsProps = ReferenceFieldProps;
/** Layered sine ribbons move through a bounded field. */
export function Strands(props: StrandsProps) {
  return <ReferenceField {...props} kind="strands" />;
}
