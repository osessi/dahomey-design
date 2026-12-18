"use client";

/**
 * Neutral CLI Session, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** @registry name="agent-cli-neutral-session" type="block" title="Neutral CLI Session" description="A terminal session in the neutral look: the surface and NeutralHeader, then the Neutral parts you put in it, in any order." */

import { CliShell, type HarnessSessionProps } from "../agent-cli-core/agent-cli-core";
import { NeutralHeader } from "./agent-cli-neutral";

/** A neutral session: the surface and the NeutralHeader, then the parts you put in it, in any order. */
export function NeutralSession({ agent, model, cwd, mark, meta, welcome, ...shell }: HarnessSessionProps) {
  const name = agent ?? "Agent";
  return <CliShell {...shell} preset="neutral" agent={name} header={<NeutralHeader agent={name} model={model} cwd={cwd} mark={mark} meta={meta} {...welcome} />} />;
}
