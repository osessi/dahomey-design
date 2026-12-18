"use client";

/**
 * Click Spark, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/click-spark.css";
import * as React from "react";
import { ReferenceField, type ReferenceFieldProps } from "../lib/reference-field";
export type ClickSparkProps = ReferenceFieldProps;
/** Finite radial accents respond to pointer or keyboard activation. */
export function ClickSpark(props: ClickSparkProps) {
  return <ReferenceField {...props} kind="click-spark" />;
}
