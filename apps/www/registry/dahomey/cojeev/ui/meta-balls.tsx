"use client";

/**
 * Meta Balls, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/meta-balls.css";
import * as React from "react";
import { ReferenceField, type ReferenceFieldProps } from "../lib/reference-field";
export type MetaBallsProps = ReferenceFieldProps;
/** Moving scalar-field bodies meet in true liquid joins. */
export function MetaBalls(props: MetaBallsProps) {
  return <ReferenceField {...props} kind="meta-balls" />;
}
