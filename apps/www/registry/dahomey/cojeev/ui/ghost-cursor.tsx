"use client";

/**
 * Ghost Cursor, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/ghost-cursor.css";
import * as React from "react";
import { ReferenceField, type ReferenceFieldProps } from "../lib/reference-field";
export type GhostCursorProps = ReferenceFieldProps;
/** An inertial translucent ink trail follows the local pointer. */
export function GhostCursor(props: GhostCursorProps) {
  return <ReferenceField {...props} kind="ghost-cursor" />;
}
