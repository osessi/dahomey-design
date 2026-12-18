"use client";

/**
 * OTP / Verification Code Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OtpVerificationBlock } from "@/registry/dahomey/reactframe/otp-verification-block/otp-verification-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 720 }}>
      <OtpVerificationBlock />
    </div>
  );
}
