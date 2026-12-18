"use client";

/**
 * Print Button demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PrintButton } from "@/registry/dahomey/uibrik/print-button/print-button";

export default function Preview() {
  return (
    <>
    <PrintButton
      label="Print"
      printingLabel="Printing"
      doneLabel="Printed"
      pages={5}
      pageDuration={1.1}
      resetAfter={3}
      successColor="var(--brand-3)"
      size="md"
      onPrint={() => {}}
      onCancel={() => {}}
      onDone={() => {}}
    />
    </>
  );
}
