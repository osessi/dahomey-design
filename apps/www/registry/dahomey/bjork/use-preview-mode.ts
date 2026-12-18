"use client";

/**
 * BJORK UI, use-preview-mode.ts, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMemo, useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

function getSearchSnapshot() {
  return typeof window === "undefined" ? "" : window.location.search;
}

export function usePreviewSearchParam(name: string) {
  const search = useSyncExternalStore(subscribe, getSearchSnapshot, () => "");

  return useMemo(() => new URLSearchParams(search).get(name), [name, search]);
}

export function usePreviewMode() {
  return usePreviewSearchParam("preview") === "1";
}
