"use client";

/**
 * Pagination (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react';
import { Pagination } from "@/registry/dahomey/watermelon/pagination";

export default function PaginationDemo() {
  const [page, setPage] = useState(5);

  return <Pagination totalPages={15} value={page} onChange={setPage} />;
}
