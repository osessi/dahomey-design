"use client";

/**
 * Horizontal Scroll Stack, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  HorizontalScrollStack,
  ScrollStackItem,
} from "../blocks/HorizontalScrollStackBlock";
import { HorizontalRail } from "../blocks/HorizontalRailBlock";
import {
  Compass,
  Cpu,
  FileText,
  Layers,
  Rocket,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const demoProcessItems: ScrollStackItem[] = [
  {
    id: "1",
    title: "Understand",
    description:
      "Business goals and strategies, persona and painpoints, competitors.",
    icon: <Compass className="w-6 h-6" />,
  },
  {
    id: "2",
    title: "Define",
    description:
      "Strategy, information architecture, user flows, moodboard, visual direction.",
    icon: <FileText className="w-6 h-6" />,
  },
  {
    id: "3",
    title: "Ideate",
    description: "Brainstorming, solution propose, sketching, wireframing.",
    icon: <Sparkles className="w-6 h-6" />,
  },
  {
    id: "4",
    title: "Design",
    description: "Style guide, design system, interface design",
    icon: <Layers className="w-6 h-6" />,
  },
  {
    id: "5",
    title: "Test",
    description: "User testing, feedback collection and implementation",
    icon: <ShieldCheck className="w-6 h-6" />,
  },
  {
    id: "6",
    title: "Approval",
    description: "Submission for client approval",
    icon: <Cpu className="w-6 h-6" />,
  },
  {
    id: "7",
    title: "Delivery",
    description: "Asset preparation, assets exports.",
    icon: <Rocket className="w-6 h-6" />,
  },
];

const getThemeColorHex = (c: string) => {
  if (c.startsWith("#")) return c;
  const map: Record<string, string> = { primary: "var(--primary)", default: "var(--primary)", indigo: "var(--primary)", rose: "var(--destructive)", emerald: "var(--brand-3)", lavender: "var(--brand-2)" };
  return map[c] || "var(--primary)";
};

export default function HorizontalScrollStackDemo({
  title,
  subtitle,
  itemCount,
  color = "primary",
  variant = "stack",
}: {
  title?: string;
  subtitle?: string;
  /** Trims the rail so the pinned scroll distance shortens. */
  itemCount?: number;
  color?: string;
  variant?: "stack" | "rail";
}) {
  const items = itemCount
    ? demoProcessItems.slice(0, itemCount)
    : demoProcessItems;

  return (
    <div
      className="w-full relative"
      style={{ "--theme-color": getThemeColorHex(color) } as React.CSSProperties}
    >
      {variant === "rail" ? (
        <HorizontalRail
          key={`rail-${items.length}-${title}-${subtitle}`}
          items={items}
          title={title}
          subtitle={subtitle}
        />
      ) : (
        <HorizontalScrollStack
          key={`stack-${items.length}-${title}-${subtitle}`}
          items={items}
          title={title}
          subtitle={subtitle}
        />
      )}
    </div>
  );
}
