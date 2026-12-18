// The article template as its docs page shows it: the first sample article of the docs, in English.
import { BlogPost } from "@/registry/dahomey/neumorphism/blocks/blog-post";
import { demoBlogArticles } from "./blog-demo";

export default function TemplateBlogPostDemo() {
  return <BlogPost post={demoBlogArticles.en[0]} backHref="#" />;
}
