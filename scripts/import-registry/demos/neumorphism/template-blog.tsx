// The blog template as its docs page shows it: the sample articles of the docs, in English.
import { Blog } from "@/registry/dahomey/neumorphism/blocks/blog";
import { demoBlogArticles } from "./blog-demo";

export default function TemplateBlogDemo() {
  return <Blog posts={demoBlogArticles.en} basePath="#" />;
}
