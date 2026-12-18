"use client";

/**
 * Pagination demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Pagination from "@/registry/dahomey/smoothui/pagination";
import { useState } from "react";

export default function PaginationDemo() {
  const [page, setPage] = useState(4);
  return <Pagination onPageChange={setPage} page={page} totalPages={12} />;
}
