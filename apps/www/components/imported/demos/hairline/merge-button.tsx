"use client";

/**
 * Merge button demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MergeButton } from "@/registry/dahomey/hairline/merge-button";
import "./_sounds";

import { stub } from "../stub";

const mergePullRequest = stub();
const pr = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<MergeButton strategy="squash" onMerge={() => mergePullRequest(pr.number)} />
    </div>
  );
}
