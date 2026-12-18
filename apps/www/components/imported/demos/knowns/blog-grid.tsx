"use client";

/**
 * Blog grid demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BlogGrid } from "@/registry/dahomey/knowns/blocks/content/blog-grid";
import { POSTS } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <BlogGrid title="Blog" description="Les notes de l'équipe sur la construction avec des agents." posts={POSTS} pageSize={4} paging="load-more" />
    </div>
  );
}
