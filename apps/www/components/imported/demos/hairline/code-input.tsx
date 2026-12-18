"use client";

/**
 * Code input demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CodeInput } from "@/registry/dahomey/hairline/code-input";
import "./_sounds";

import { stub } from "../stub";

const verify = stub();
const sendCode = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<CodeInput
  groups={[3, 3]}
  onComplete={(code) => verify(code)} // resolve true to accept, false or throw to reject
  onResend={() => sendCode()}
/>
    </div>
  );
}
