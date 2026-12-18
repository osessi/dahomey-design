/**
 * Docs Site, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DocsSite } from "./docs-site";

export default function DocsSiteDemo() {
  return (
    <DocsSite
      dashboardHref="https://kestrel.example/dashboard"
      editHref={(page) => `https://kestrel.example/docs/edit/${page}.mdx`}
    />
  );
}
