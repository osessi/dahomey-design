import { BlogGrid } from "@/components/ui/knowns/blocks/content/blog-grid";
import { POSTS } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <BlogGrid title="Blog" description="Les notes de l'équipe sur la construction avec des agents." posts={POSTS} pageSize={4} paging="load-more" />
    </div>
  );
}
