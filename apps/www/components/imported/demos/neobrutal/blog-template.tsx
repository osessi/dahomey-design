"use client";

/**
 * Blog template demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import BlogTemplate from "@/registry/dahomey/neobrutal/templates/blog-template";
import { BLOG_POSTS } from "@/registry/dahomey/neobrutal/lib/blog-posts";

export default function Page() {
  return (
    <main>
      <BlogTemplate posts={BLOG_POSTS} />
    </main>
  );
}
