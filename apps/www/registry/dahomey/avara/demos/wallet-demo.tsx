"use client";

/**
 * Wallet, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import {
  Wallet,
  type WalletProps,
} from "../blocks/WalletBlock";

export default function WalletDemo(props: WalletProps) {
  return (
    <div className="w-full flex items-center justify-center min-h-[520px] p-4">
      <Wallet className="w-full" {...props} />
    </div>
  );
}
