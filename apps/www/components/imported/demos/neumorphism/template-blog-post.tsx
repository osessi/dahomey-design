"use client";

/**
 * Blog post workspace demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The article template as its docs page shows it: the first sample article of the docs, in English.
import { BlogPost } from "@/registry/dahomey/neumorphism/blocks/blog-post";
import { demoBlogArticles } from "./blog-demo";

export default function TemplateBlogPostDemo() {
  return <BlogPost post={demoBlogArticles.en[0]} backHref="#" />;
}
