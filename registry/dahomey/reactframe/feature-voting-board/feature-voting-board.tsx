"use client";

/**
 * Feature Voting Board, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { Layers, Plus, Search, ChevronUp } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function Frame({
  name,
  title,
  description,
  theme,
  className,
  toolbar,
  children,
}: {
  name: string;
  title: string;
  description: string;
  theme: "dark" | "light";
  className?: string;
  toolbar?: React.ReactNode;
  children: React.ReactNode;
}) {
  const dark = theme === "dark";
  return (
    <section
      aria-label={name}
      className={twMerge(
        clsx(
          "w-full overflow-hidden rounded-xl border font-sans antialiased",
          className,
        ),
      )}
      style={
        {
          background: dark ? "var(--surface-1)" : "var(--background)",
          color: dark ? "var(--foreground)" : "var(--foreground)",
          borderColor: dark ? "color-mix(in srgb, var(--foreground) 7.1%, transparent)" : "color-mix(in srgb, var(--foreground) 8.6%, transparent)",
          "--board-panel": dark ? "var(--surface-2)" : "var(--surface-1)",
          "--board-canvas": dark ? "var(--surface-1)" : "var(--background)",
          "--board-input": dark ? "var(--surface-3)" : "var(--surface-2)",
          "--board-accent": dark ? "var(--brand-2)" : "var(--brand-2)",
        } as React.CSSProperties
      }
    >
      <header className="flex items-center justify-between border-b border-current/[0.07] px-6 py-3 text-[11px]">
        <span className="flex items-center gap-2">
          <Layers size={14} className="opacity-45" />
          <span className="opacity-50">Workspace</span>
          <span className="px-1 opacity-20">/</span>
          {name}
        </span>
        <span className="flex size-6 items-center justify-center rounded-full border border-current/10 text-[9px] opacity-60">
          AL
        </span>
      </header>
      <div className="px-6 pb-5 pt-6">
        <p className="mb-2 text-[9px] tracking-[0.14em] opacity-35">
          PRODUCT WORKSPACE
        </p>
        <h2 className="text-[23px] font-medium tracking-[-0.035em]">{title}</h2>
        <p className="mt-2 text-xs leading-relaxed opacity-45">{description}</p>
      </div>
      {toolbar && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-current/[0.07] px-6 py-3">
          {toolbar}
        </div>
      )}
      {children}
    </section>
  );
}
const button =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-current/10 px-2.5 py-1.5 text-[11px] transition-colors hover:bg-current/5 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-25";
const primary =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-background/15 bg-brand-2 px-3 py-1.5 text-[11px] font-medium text-background hover:bg-brand-2 focus-visible:outline-2 focus-visible:outline-offset-2";
const input =
  "min-w-0 rounded-md border border-current/10 bg-[var(--board-input)] px-3 py-2 text-xs outline-none focus:border-brand-2";

export interface FeatureRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "Under review" | "Planned" | "In progress" | "Shipped";
  votes: number;
  author: string;
}
export interface FeatureVotingBoardProps {
  title?: string;
  theme?: "dark" | "light";
  initialFeatures?: FeatureRequest[];
  onFeaturesChange?: (features: FeatureRequest[]) => void;
  className?: string;
}
const statuses = ["Under review", "Planned", "In progress", "Shipped"] as const;
const statusColors = {
  "Under review": "var(--muted-foreground)",
  Planned: "var(--brand-2)",
  "In progress": "var(--primary)",
  Shipped: "var(--brand-3)",
};
const initial: FeatureRequest[] = [
  {
    id: "f1",
    title: "A home for every project",
    description:
      "Organize related documents, issues and decisions in a shared project space. Less searching, more context.",
    category: "Workspace",
    status: "In progress",
    votes: 128,
    author: "SK",
  },
  {
    id: "f2",
    title: "Offline, without missing a beat",
    description:
      "Keep capturing ideas when the connection drops. Sync changes when you're back online.",
    category: "Experience",
    status: "Planned",
    votes: 96,
    author: "JD",
  },
  {
    id: "f3",
    title: "A public API for your workflows",
    description:
      "Connect the tools you already use with a thoughtful API, webhooks and clear documentation.",
    category: "Integrations",
    status: "Under review",
    votes: 84,
    author: "AL",
  },
  {
    id: "f4",
    title: "Make it feel like your workspace",
    description:
      "Custom accent colors and a little more control over the details of your workspace.",
    category: "Experience",
    status: "Under review",
    votes: 62,
    author: "MK",
  },
  {
    id: "f5",
    title: "Find anything, from anywhere",
    description:
      "One shortcut to search across projects, documents and people.",
    category: "Workspace",
    status: "Shipped",
    votes: 51,
    author: "SK",
  },
];
export function FeatureVotingBoard({
  title = "Help shape what comes next.",
  theme: themeProp,
  initialFeatures = initial,
  onFeaturesChange,
  className,
}: FeatureVotingBoardProps) {
  const theme = useMode(themeProp);
  const [features, setFeatures] = React.useState(() =>
    initialFeatures.map((feature) => ({ ...feature })),
  );
  const [votes, setVotes] = React.useState<string[]>([]);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState("All statuses");
  const [sort, setSort] = React.useState("Top voted");
  const [selected, setSelected] = React.useState<string | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState("Experience");
  const current = React.useRef(features);
  const update = (next: FeatureRequest[]) => {
    current.current = next;
    setFeatures(next);
    onFeaturesChange?.(next);
  };
  const visible = features
    .filter(
      (feature) =>
        (filter === "All statuses" || feature.status === filter) &&
        `${feature.title} ${feature.description} ${feature.category}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Top voted"
        ? b.votes - a.votes
        : features.indexOf(b) - features.indexOf(a),
    );
  const toggle = (id: string) => {
    const has = votes.includes(id);
    update(
      current.current.map((feature) =>
        feature.id === id
          ? { ...feature, votes: Math.max(0, feature.votes + (has ? -1 : 1)) }
          : feature,
      ),
    );
    setVotes((values) =>
      has ? values.filter((value) => value !== id) : [...values, id],
    );
  };
  return (
    <Frame
      name="Feature requests"
      title={title}
      description="Good products are built together. Share an idea, or support one you believe in."
      theme={theme}
      className={className}
      toolbar={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 rounded-md border border-current/10 bg-[var(--board-input)] px-2.5">
              <Search size={12} className="opacity-40" />
              <input
                aria-label="Search features"
                placeholder="Search ideas…"
                className="w-36 bg-transparent py-2 text-[11px] outline-none"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <select
              aria-label="Filter feature status"
              className={input}
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              {["All statuses", ...statuses].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <select
              aria-label="Sort features"
              className={input}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option>Top voted</option>
              <option>Newest</option>
            </select>
          </div>
          <button
            className={primary}
            aria-expanded={adding}
            onClick={() => setAdding(!adding)}
          >
            <Plus size={13} /> Suggest a feature
          </button>
        </>
      }
    >
      {adding && (
        <form
          className="space-y-3 border-b border-current/10 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim() || !description.trim()) return;
            const id = crypto.randomUUID();
            update([
              ...current.current,
              {
                id,
                title: draft.trim(),
                description: description.trim(),
                category,
                status: "Under review",
                votes: 0,
                author: "You",
              },
            ]);
            setDraft("");
            setDescription("");
            setAdding(false);
            setFilter("All statuses");
            setQuery("");
            setSort("Newest");
            setSelected(id);
          }}
        >
          <div className="flex flex-wrap gap-2">
            <input
              aria-label="Feature title"
              className={input + "flex-1"}
              required
              maxLength={100}
              placeholder="A short, clear title"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <select
              aria-label="Feature category"
              className={input}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {["Experience", "Workspace", "Integrations"].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </div>
          <textarea
            aria-label="Feature description"
            className={input + "w-full resize-none"}
            required
            maxLength={600}
            placeholder="What would this help you do?"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <div className="flex gap-2">
            <button type="submit" className={primary}>
              Submit idea
            </button>
            <button
              type="button"
              className={button}
              onClick={() => setAdding(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="bg-[var(--board-canvas)] px-5 py-2">
        {visible.map((feature) => (
          <article
            key={feature.id}
            className="border-b border-current/[0.07] py-5 last:border-0"
          >
            <div className="flex items-start gap-4">
              <button
                aria-label={`${votes.includes(feature.id) ? "Remove vote from" : "Vote for"} ${feature.title}`}
                aria-pressed={votes.includes(feature.id)}
                onClick={() => toggle(feature.id)}
                className="flex w-12 shrink-0 flex-col items-center gap-1 rounded-lg border py-2.5 text-xs transition-colors hover:bg-current/5"
                style={{
                  borderColor: votes.includes(feature.id)
                    ? "color-mix(in srgb, var(--brand-2) 43.9%, transparent)"
                    : "#88888825",
                  background: votes.includes(feature.id)
                    ? "color-mix(in srgb, var(--brand-2) 7.1%, transparent)"
                    : "var(--board-panel)",
                  color: votes.includes(feature.id)
                    ? "var(--board-accent)"
                    : undefined,
                }}
              >
                <ChevronUp size={14} />
                <span>{feature.votes}</span>
              </button>
              <div className="min-w-0 flex-1">
                <button
                  aria-expanded={selected === feature.id}
                  aria-label={`Open feature ${feature.title}`}
                  onClick={() =>
                    setSelected(selected === feature.id ? null : feature.id)
                  }
                  className="block text-left text-[13px] font-medium tracking-tight hover:underline"
                >
                  {feature.title}
                </button>
                <p
                  className={`mt-2 text-[11px] leading-relaxed opacity-45 ${selected === feature.id ? "" : "line-clamp-2"}`}
                >
                  {feature.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[9px]">
                  <span className="rounded border border-current/10 px-1.5 py-0.5 opacity-45">
                    {feature.category}
                  </span>
                  <span
                    className="flex items-center gap-1.5"
                    style={{ color: statusColors[feature.status] }}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {feature.status}
                  </span>
                  <span className="opacity-30">by {feature.author}</span>
                </div>
              </div>
            </div>
            {selected === feature.id && (
              <div className="ml-16 mt-4 flex flex-wrap items-center gap-3 rounded-md border border-current/10 bg-[var(--board-panel)] p-3">
                <label className="text-[10px] opacity-60">
                  Update status{" "}
                  <select
                    aria-label={`Status for ${feature.title}`}
                    className={input}
                    value={feature.status}
                    onChange={(event) =>
                      update(
                        current.current.map((item) =>
                          item.id === feature.id
                            ? {
                                ...item,
                                status: event.target
                                  .value as FeatureRequest["status"],
                              }
                            : item,
                        ),
                      )
                    }
                  >
                    {statuses.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>
                <span className="text-[10px] opacity-35">
                  {feature.votes} people support this idea
                </span>
              </div>
            )}
          </article>
        ))}
        {!visible.length && (
          <div className="py-16 text-center">
            <Search size={20} className="mx-auto mb-3 opacity-20" />
            <p className="text-xs opacity-50">No ideas match your search.</p>
            <button
              className={button + "mt-3"}
              onClick={() => {
                setQuery("");
                setFilter("All statuses");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
      <footer
        role="status"
        className="flex flex-wrap justify-between gap-2 border-t border-current/[0.07] px-5 py-3 text-[10px] opacity-40"
      >
        <span>
          {visible.length} ideas · {votes.length} supported by you
        </span>
        <span>Thoughtful feedback moves us forward.</span>
      </footer>
    </Frame>
  );
}
export default FeatureVotingBoard;
