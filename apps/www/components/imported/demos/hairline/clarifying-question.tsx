"use client";

/**
 * Clarifying question demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ClarifyingQuestion } from "@/registry/dahomey/hairline/clarifying-question";
import "./_sounds";

import { stub } from "../stub";

const reply = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ClarifyingQuestion
  question="Which shop is this plan for?"
  options={[{ id: "main", label: "Main Street" }, { id: "harbour", label: "Harbour Road" }]}
  onAnswer={(answer) => reply(answer)}
/>
    </div>
  );
}
