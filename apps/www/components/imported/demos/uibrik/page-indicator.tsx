"use client";

/**
 * Page Indicator demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PageIndicator } from "@/registry/dahomey/uibrik/page-indicator/page-indicator";

export default function Preview() {
  return (
    <>
    <PageIndicator
      total={48}
      visible={11}
      defaultPage={6}
      dragStep={14}
      stretch={30}
      showNumber
      onChange={(page) => {}}
    />
    </>
  );
}
