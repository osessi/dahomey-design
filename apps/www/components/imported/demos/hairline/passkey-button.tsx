"use client";

/**
 * Passkey button demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PasskeyButton } from "@/registry/dahomey/hairline/passkey-button";
import "./_sounds";

import { stub } from "../stub";

const signInWithPasskey = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<PasskeyButton onVerify={() => signInWithPasskey()} />
    </div>
  );
}
