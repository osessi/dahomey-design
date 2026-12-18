"use client";

/**
 * Split Scroll Stack, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ScrollStackItem,
  SplitScrollStack,
} from "../blocks/SplitScrollStackBlock";
import {
  BarChart3,
  Cpu,
  LayoutTemplate,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useRef, useState } from "react";

const getThemeColorHex = (c: string) => {
  if (c.startsWith("#")) return c;
  const map: Record<string, string> = { primary: "var(--primary)", default: "var(--primary)", indigo: "var(--primary)", rose: "var(--destructive)", emerald: "var(--brand-3)", lavender: "var(--brand-2)" };
  return map[c] || "var(--primary)";
};

// Abstract UI Mockups for the Stack Cards
const MockLandingView = () => (
  <div className="w-full h-full flex flex-col gap-3 justify-center">
    <div className="flex items-center gap-2 mb-2">
      <LayoutTemplate className="w-8 h-8 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" />
      <span className="text-lg font-semibold text-foreground tracking-tight">
        High-Converting UI
      </span>
    </div>
    <div className="w-full h-24 rounded-xl bg-foreground/5 border border-border p-4 flex flex-col justify-between relative overflow-hidden">
      <div className="w-2/3 h-3 bg-foreground/20 rounded-full" />
      <div className="w-1/2 h-2.5 bg-foreground/10 rounded-full" />
      <div className="flex gap-2 mt-auto">
        <div className="h-6 w-20 rounded-md bg-primary/20 border border-primary/40 flex items-center justify-center text-[10px] font-semibold text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]">
          CTA Button
        </div>
        <div className="h-6 w-16 rounded-md bg-foreground/10" />
      </div>
    </div>
  </div>
);

const MockSaaSView = () => (
  <div className="w-full h-full flex flex-col gap-3 justify-center">
    <div className="flex items-center gap-2 mb-1">
      <BarChart3 className="w-8 h-8 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]" />
      <span className="text-lg font-semibold text-foreground tracking-tight">
        SaaS Dashboard Architecture
      </span>
    </div>
    <div className="grid grid-cols-2 gap-3 w-full">
      <div className="h-20 rounded-xl bg-brand-2/10 border border-brand-2/20 p-3 flex flex-col justify-between">
        <span className="text-[10px] text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] font-mono uppercase">
          MRR Growth
        </span>
        <span className="text-xl font-bold text-foreground">+148.2%</span>
      </div>
      <div className="h-20 rounded-xl bg-foreground/5 border border-border p-3 flex flex-col justify-between">
        <span className="text-[10px] text-muted-foreground font-mono uppercase">
          Active Users
        </span>
        <span className="text-xl font-bold text-foreground">24,892</span>
      </div>
    </div>
  </div>
);

const MockAIView = () => (
  <div className="w-full h-full flex flex-col gap-3 justify-center">
    <div className="flex items-center gap-2 mb-1">
      <Cpu className="w-8 h-8 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]" />
      <span className="text-lg font-semibold text-foreground tracking-tight">
        AI & LLM Integration
      </span>
    </div>
    <div className="w-full rounded-xl bg-foreground/5 border border-brand-3/30 p-3.5 font-mono text-xs text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-[10px] text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]/80 border-b border-brand-3/20 pb-1">
        <span>TERMINAL // AI_ENGINE</span>
        <span>STATUS: ACTIVE</span>
      </div>
      <p className="mt-1 text-[11px]">&gt; Initializing RAG pipeline...</p>
      <p className="text-[11px]">&gt; Vector embeddings synced (1.2ms)</p>
      <p className="text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] dark:text-white font-semibold animate-pulse">
        &gt; Ready for token streaming_
      </p>
    </div>
  </div>
);

const MockMobileView = () => (
  <div className="w-full h-full flex items-center justify-between gap-4">
    <div className="flex flex-col justify-center gap-2">
      <div className="flex items-center gap-2">
        <Smartphone className="w-8 h-8 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]" />
        <span className="text-lg font-semibold text-foreground tracking-tight">
          Mobile First
        </span>
      </div>
      <p className="text-xs text-muted-foreground max-w-[180px] leading-relaxed">
        Silky 60fps native performance across mobile platforms.
      </p>
    </div>
    <div className="w-28 h-36 rounded-xl bg-foreground/5 border-2 border-foreground/20 p-2 flex flex-col gap-2 flex-shrink-0 relative">
      <div className="w-8 h-1.5 bg-foreground/20 rounded-full mx-auto" />
      <div className="w-full h-12 rounded-lg bg-destructive/10 border border-destructive/30 mt-1 flex items-center justify-center">
        <Sparkles className="w-5 h-5 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] animate-spin" />
      </div>
      <div className="w-3/4 h-2 bg-foreground/15 rounded-full mt-auto" />
      <div className="w-1/2 h-2 bg-foreground/10 rounded-full" />
    </div>
  </div>
);

const items: ScrollStackItem[] = [
  {
    id: "landing",
    stepNumber: "01",
    title: "Landing Page Design",
    description:
      "Most landing pages fail quietly. Traffic comes in, nothing happens. We engineer high-converting layouts with scroll-triggered GSAP animations that capture attention.",
    tags: ["Conversion Focused", "Design To Code", "Mobile First"],
    color: "bg-card border-border text-card-foreground",
    cardContent: <MockLandingView />,
  },
  {
    id: "saas",
    stepNumber: "02",
    title: "SaaS Product Development",
    description:
      "Every successful SaaS product starts with a complex problem. We build modular, multi-tenant web applications designed to scale cleanly to millions of requests.",
    tags: [
      "Multi-Tenant Architecture",
      "Payments Integration",
      "Real-Time Sync",
    ],
    color: "bg-card border-border text-card-foreground",
    cardContent: <MockSaaSView />,
  },
  {
    id: "ai",
    stepNumber: "03",
    title: "AI Product Development",
    description:
      "Building an AI product is not about just plugging in an API. We fine-tune custom LLM models, engineer vector RAG pipelines, and build streaming chat UIs.",
    tags: [
      "LLM API Integration",
      "Vector RAG Setup",
      "Custom Model Training",
    ],
    color: "bg-card border-border text-card-foreground",
    cardContent: <MockAIView />,
  },
  {
    id: "mobile",
    stepNumber: "04",
    title: "Mobile App Development",
    description:
      "Building a mobile app shouldn't mean managing two separate codebases. We deploy unified architectures with silky native device performance.",
    tags: ["Mobile", "Single Codebase Build", "Store Submission"],
    color: "bg-card border-border text-card-foreground",
    cardContent: <MockMobileView />,
  },
];

export default function SplitScrollStackDemo({
  stickySide = "right",
  cardDepthScale = 0.06,
  cardOffset = 20,
  color = "primary",
}: {
  stickySide?: "left" | "right";
  cardDepthScale?: number;
  cardOffset?: number;
  color?: string;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [, setActiveStepIndex] = useState(0);

  return (
    <div
      className="w-full rounded-xl bg-muted/50 relative overflow-hidden transition-colors"
      style={{ "--theme-color": getThemeColorHex(color) } as React.CSSProperties}
    >
      {/* Scroll instruction banner */}
      <div className="hidden md:block absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-background/90 text-foreground text-[11px] font-semibold uppercase tracking-widest px-4 py-1.5 rounded-full pointer-events-none">
        ↓ Scroll inside preview box to trigger stack ↓
      </div>

      {/* Internal Scrollable Viewport */}
      <div
        ref={viewportRef}
        className="w-full h-[680px] overflow-y-auto overflow-x-hidden custom-scrollbar px-6 sm:px-12 relative"
      >
        <SplitScrollStack
          items={items}
          stickySide={stickySide}
          cardDepthScale={cardDepthScale}
          cardOffset={cardOffset}
          color={getThemeColorHex(color)}
          scrollerRef={viewportRef}
          onActiveIndexChange={setActiveStepIndex}
        />
      </div>
    </div>
  );
}
