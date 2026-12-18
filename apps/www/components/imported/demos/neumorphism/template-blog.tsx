"use client";

/**
 * Blog archive workspace demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The blog template as its docs page shows it: the sample articles of the docs, in English.
import { Blog } from "@/registry/dahomey/neumorphism/blocks/blog";
import { demoBlogArticles } from "./blog-demo";

export default function TemplateBlogDemo() {
  return <Blog posts={demoBlogArticles.en} basePath="#" />;
}
