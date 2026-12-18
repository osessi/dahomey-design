"use client";

/**
 * Swarm Cursor, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/swarm-cursor.css";
import * as React from "react";
import { ReferenceField, type ReferenceFieldProps } from "../lib/reference-field";
export type SwarmCursorProps = ReferenceFieldProps;
/** A local flock of ink seeds follows the pointer and scatters on click. */
export function SwarmCursor(props: SwarmCursorProps) {
  return <ReferenceField {...props} kind="swarm-cursor" />;
}
