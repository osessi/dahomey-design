/**
 * Blog 01, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Image from "next/image";
import { Badge } from "@/components/dahomey/badge";
import { Card, CardContent, CardHeader } from "@/components/dahomey/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/dahomey/select";

const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "latest", label: "Latest" },
  { value: "popular", label: "Popular" },
];

const blogPosts = [
  {
    category: "Travel",
    title: "A quiet weekend spent on the northern coast",
    author: "Jon Bell",
    authorImage:
      "/demo-media/render-mask.webp",
    date: "Sep 12, 2026",
    image:
      "/demo-media/render-hut.webp",
  },
  {
    category: "Culture",
    title: "Why small seaside towns are opening new public spaces",
    author: "Maya Chen",
    authorImage:
      "/demo-media/render-mouse.webp",
    date: "Sep 10, 2026",
    image:
      "/demo-media/render-watch.webp",
  },
  {
    category: "Science",
    title: "What marine researchers are learning from warmer oceans",
    author: "Daniel Ortiz",
    authorImage:
      "/demo-media/render-padlock.webp",
    date: "Sep 8, 2026",
    image:
      "/demo-media/render-cowrie.webp",
  },
  {
    category: "Wellness",
    title: "Seven small daily habits that make mornings less rushed",
    author: "Noah Williams",
    authorImage:
      "/demo-media/render-speaker.webp",
    date: "Sep 5, 2026",
    image:
      "/demo-media/render-orb.webp",
  },
  {
    category: "Home",
    title: "How to grow a thriving balcony garden that lasts all summer",
    author: "Sophie Martin",
    authorImage:
      "/demo-media/render-speaker.webp",
    date: "Sep 3, 2026",
    image:
      "/demo-media/render-hut.webp",
  },
  {
    category: "Travel",
    title: "The remote mountain villages bringing old trails back to life",
    author: "Jon Bell",
    authorImage:
      "/demo-media/render-mask.webp",
    date: "Sep 1, 2026",
    image:
      "/demo-media/render-hut.webp",
  },
  {
    category: "Technology",
    title: "Inside the small university labs building cleaner batteries",
    author: "Marcus Lee",
    authorImage:
      "/demo-media/render-rocket.webp",
    date: "Aug 30, 2026",
    image:
      "/demo-media/render-speaker.webp",
  },
  {
    category: "Culture",
    title: "The local photographers documenting everyday city life",
    author: "Clara Evans",
    authorImage:
      "/demo-media/render-laptop.webp",
    date: "Aug 28, 2026",
    image:
      "/demo-media/render-djembe.webp",
  },
];

const Blog = () => {
  return (
    <div className="mx-auto max-w-(--breakpoint-xl) px-6 py-16 xl:px-0">
      <div className="flex items-end justify-between">
        <h2 className="font-semibold text-[1.5rem] tracking-tight">
          Today&apos;s posts
        </h2>
        <Select defaultValue="recommended" items={sortOptions}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {blogPosts.map((post) => (
          <Card className="gap-3 bg-muted/30 py-0 shadow-none" key={post.title}>
            <CardHeader className="p-1.5 pb-0">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                <Image
                  alt={post.title}
                  className="object-cover"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  src={post.image}
                />
              </div>
            </CardHeader>
            <CardContent className="px-4 pt-0 pb-5">
              <Badge variant="secondary">{post.category}</Badge>

              <h3 className="mt-4 font-medium text-[1.4rem] text-xl tracking-[-0.015em]">
                {post.title}
              </h3>
              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Image
                    alt={post.author}
                    className="size-8 rounded-full object-cover"
                    height={32}
                    src={post.authorImage}
                    width={32}
                  />
                  <span className="font-medium text-muted-foreground">
                    {post.author}
                  </span>
                </div>

                <span className="text-muted-foreground text-sm">
                  {post.date}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Blog;
