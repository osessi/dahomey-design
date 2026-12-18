"use client";

/**
 * Error, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React, { useState } from "react";
import ErrorSection from "../blocks/ErrorBlock";

export default function ErrorSectionDemo({
  variant = "terminal",
  errorCode,
  title,
  description,
  errorId,
}: {
  variant?:
    | "terminal"
    | "modern-animated"
    | "cosmic-pulse"
    | "service-pipeline"
    | "pipeline"
    | "quantum-glitch"
    | "quantum-hud"
    | "prismatic-glass"
    | "prismatic"
    | "aurora-prism";
  errorCode?: string;
  title?: string;
  description?: string;
  errorId?: string;
}) {
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2500);
  };

  return (
    <div className="relative -my-6 -mx-4 w-[calc(100%+2rem)] min-w-[calc(100%+2rem)] max-w-none flex flex-col items-center justify-center overflow-hidden">
      {notice && (
        <div className="absolute top-6 z-50 text-xs px-4 py-1.5 rounded-full bg-brand-3/10 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] border border-brand-3/20 font-mono">
          {notice}
        </div>
      )}

      <div className="w-full">
        <ErrorSection
          variant={variant}
          errorCode={errorCode}
          title={title}
          description={description}
          errorId={errorId}
          onRetry={() => showNotice("Triggered recovery action: re-initiating cluster pipeline...")}
          onHome={() => showNotice("Redirecting to root homepage...")}
          onSupport={() => showNotice("Opening escalation support channel...")}
          className="w-full min-h-[560px] sm:min-h-[640px]"
        />
      </div>
    </div>
  );
}
