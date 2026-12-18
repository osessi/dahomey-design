/**
 * Search Scan, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SearchScan } from "./search-scan";

export default function SearchScanDemo() {
  return (
    <SearchScan
      description="Type a word and we'll find it in your notes, specs and files."
      hue="sky"
      query="roadmap"
      title="Search across every doc"
    />
  );
}
