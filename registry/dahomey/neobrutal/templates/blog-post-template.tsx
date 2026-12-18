/**
 * Blog template, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowLeft, Clock3, FileText } from "lucide-react";

import { buttonVariants } from "../button-variants";
import type { BlogPost } from "../lib/blog-posts";

type BlogPostTemplateProps = {
  backHref?: string;
  post: BlogPost;
};

export default function BlogPostTemplate({ backHref = "/blog", post }: BlogPostTemplateProps) {
  return (
    <div id="top" className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b-2 border-foreground bg-surface-1">
        <div className="mx-auto flex h-12 w-full max-w-3xl items-center justify-between px-4 sm:px-6">
          <a
            href={backHref}
            className="group flex items-center gap-2 font-bold"
            aria-label="Worklog home"
          >
            <span className="grid size-7 place-items-center rounded-[6px] border-2 border-foreground bg-primary text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)] transition-[translate,box-shadow] duration-[140ms] ease-[ease] motion-reduce:transition-none group-hover:translate-x-[3px] group-hover:translate-y-[3px] group-hover:shadow-[1px_1px_0_0_var(--foreground)] group-focus-visible:translate-x-[3px] group-focus-visible:translate-y-[3px] group-focus-visible:shadow-[1px_1px_0_0_var(--foreground)] group-active:translate-x-[4px] group-active:translate-y-[4px] group-active:shadow-none">
              <FileText aria-hidden="true" className="size-3.5" />
            </span>
            <span className="text-sm">WORKLOG</span>
          </a>

          <a className="text-xs font-bold underline-offset-4 hover:underline" href={backHref}>
            All posts
          </a>
        </div>
      </header>

      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <a href={backHref} className={buttonVariants({ size: "sm", variant: "neutral" })}>
          <ArrowLeft aria-hidden="true" />
          All posts
        </a>

        <article className="mt-8">
          <header>
            <p className="text-sm font-bold text-foreground/65">{post.topic}</p>
            <h1 className="mt-3 max-w-2xl text-4xl leading-tight font-bold sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-foreground/75">{post.summary}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-bold text-foreground/60">
              <time dateTime={post.publishedAt}>
                {post.publishedLabel}, {post.publishedAt.slice(0, 4)}
              </time>
              <span aria-hidden="true">/</span>
              <span className="flex items-center gap-1.5">
                <Clock3 aria-hidden="true" className="size-4" />
                {post.readTime} read
              </span>
            </div>
          </header>

          <div className="mt-8 border-y-2 border-foreground bg-surface-1 px-5 py-6 text-lg leading-8 sm:px-7">
            <p>{post.intro}</p>
          </div>

          <div className="mt-9 space-y-10">
            {post.sections.map((section, index) => {
              const headingId = `${encodeURIComponent(post.slug)}-section-${index + 1}`;

              return (
                <section key={section.heading} aria-labelledby={headingId}>
                  <h2 id={headingId} className="text-2xl leading-tight font-bold sm:text-3xl">
                    {section.heading}
                  </h2>
                  <div className="mt-4 space-y-4 text-base leading-8 text-foreground/80 sm:text-lg">
                    {section.body.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                  {section.points ? (
                    <ul className="mt-5 list-[square] space-y-2 pl-6 leading-7 text-foreground/80">
                      {section.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              );
            })}
          </div>
        </article>
      </div>

      <footer className="border-t-2 border-foreground bg-surface-1">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-4 text-xs sm:px-6">
          <p className="font-bold">WORKLOG / 2026</p>
          <a href="#top" className="font-bold underline-offset-4 hover:underline">
            Back to top
          </a>
        </div>
      </footer>
    </div>
  );
}
