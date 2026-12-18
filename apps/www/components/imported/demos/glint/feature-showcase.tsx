"use client";

/**
 * Feature Showcase demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartNoAxesColumn, MessagesSquare, ShieldCheck, Workflow } from "lucide-react";
import type { ReactNode } from "react";
import { demoImages } from "./_demo-kit";
import { FeatureShowcase, type Feature } from "@/registry/dahomey/glint/feature-showcase";

const img = demoImages(8, 900, 680);

const Shot = ({ src, children }: { src: string; children: ReactNode }) => (
  <div className="relative size-full">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/10 to-transparent" />
    <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">{children}</div>
  </div>
);

const glass = "rounded-xl border border-background/15 bg-foreground/45 p-4 text-background shadow-2xl backdrop-blur-md";

const features: Feature[] = [
  {
    title: "Realtime analytics",
    icon: <ChartNoAxesColumn />,
    description: "Watch revenue, sign-ups and churn update the second they happen, no refresh needed.",
    visual: (
      <Shot src={img[2]}>
        <div className={glass}>
          <p className="text-xs text-background/60">Revenue this week</p>
          <p className="text-2xl font-semibold tracking-tight">$48,210 <span className="text-sm font-medium text-brand-3/40">+12.4%</span></p>
          <div className="mt-3 flex h-12 items-end gap-1.5">
            {[38, 52, 44, 61, 58, 74, 92].map((h, i) => (
              <span key={i} className="flex-1 rounded-sm bg-brand-3/32" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </Shot>
    ),
  },
  {
    title: "Shared team inbox",
    icon: <MessagesSquare />,
    description: "Assign, snooze and reply to customer threads together without stepping on each other.",
    visual: (
      <Shot src={img[4]}>
        <div className={`${glass} grid gap-3`}>
          {[
            { who: "Maya Chen", msg: "Can we move the demo to Thursday?", av: 0 },
            { who: "Leo Park", msg: "Invoice #2291 is paid, thanks!", av: 1 },
          ].map((m) => (
            <div key={m.who} className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={demoImages(2, 80, 80)[m.av]} alt="" className="size-8 rounded-full object-cover" />
              <div className="min-w-0">
                <p className="text-sm font-medium">{m.who}</p>
                <p className="truncate text-xs text-background/60">{m.msg}</p>
              </div>
            </div>
          ))}
        </div>
      </Shot>
    ),
  },
  {
    title: "No-code automations",
    icon: <Workflow />,
    description: "Chain triggers and actions visually. Route leads, tag tickets and ping Slack in a few clicks.",
    visual: (
      <Shot src={img[6]}>
        <div className={`${glass} flex flex-wrap items-center gap-2 text-sm`}>
          {["New signup", "Enrich profile", "Notify #sales"].map((s, i) => (
            <span key={s} className="flex items-center gap-2">
              {i > 0 && <span className="text-background/40">→</span>}
              <span className="rounded-lg bg-surface-1/10 px-2.5 py-1.5">{s}</span>
            </span>
          ))}
        </div>
      </Shot>
    ),
  },
  {
    title: "Enterprise security",
    icon: <ShieldCheck />,
    description: "SSO, audit logs and granular roles out of the box. SOC 2 Type II certified.",
    visual: (
      <Shot src={img[7]}>
        <div className={`${glass} flex items-center gap-3`}>
          <span className="grid size-10 place-items-center rounded-full bg-brand-3/40 text-foreground">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <p className="font-medium">All systems protected</p>
            <p className="text-xs text-background/60">Last audit passed 2 days ago</p>
          </div>
        </div>
      </Shot>
    ),
  },
];

export default function Demo(p: Record<string, unknown>) {
  return <FeatureShowcase features={features} {...p} />;
}
