"use client";

/**
 * Elastic Mesh, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/elastic-mesh.css";
import * as React from "react";
import { ReferenceField, type ReferenceFieldProps } from "../lib/reference-field";
export type ElasticMeshProps = ReferenceFieldProps;
/** A textured spring mesh yields to the pointer and settles back. */
export function ElasticMesh(props: ElasticMeshProps) {
  return <ReferenceField {...props} kind="elastic-mesh" />;
}
