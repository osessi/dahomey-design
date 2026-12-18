"use client";

/**
 * Email, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import EmailApp, {
  EmailColor,
  EmailVariant,
  LiquidGlassSvgFilter,
} from "../blocks/Email";
import { cn } from "@/lib/utils";

const sampleEmails = [
  {
    id: 1,
    sender: "Tommy Sicilia",
    email: "tommy@example.com",
    subject: "How to Succeed with Your Online Store",
    time: "01:46 PM",
    fullDate: "Dec 10, 2026, 01:46 PM",
    isStarred: false,
    isRead: false,
    avatar: "/demo-media/render-calabash.webp",
    labels: [
      {
        color: "bg-destructive",
        name: "Private",
        pill: "bg-destructive/15 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
      },
    ],
    body: "Hello,\n\nI hope you are doing well.\n\nHere are some top tips to succeed with your new store. Let me know if you want to schedule a call.",
    attachments: [],
    folder: "inbox",
  },
  {
    id: 2,
    sender: "Tressa Gass",
    email: "tressag@mail.com",
    subject: "Please find attached the latest Company Report",
    time: "01:55 PM",
    fullDate: "Dec 10, 2026, 01:55 PM",
    isStarred: true,
    isRead: true,
    avatar: "/demo-media/render-magnifier.webp",
    labels: [
      {
        color: "bg-brand-2",
        name: "Company",
        pill: "bg-brand-2/15 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
      },
    ],
    body: "Hello John,\n\nI hope you are doing well.\n\nI am sending over a company report for company. It is a PDF file.\n\nPlease let me know if you want to schedule a call or any other questions.\n\nRegards\nTressa Gass",
    attachments: [
      { name: "Q3-Financial-Report.pdf", type: "pdf", size: "2.4 MB" },
    ],
    folder: "inbox",
  },
  {
    id: 3,
    sender: "Louetta Esses",
    email: "louetta@mail.com",
    subject: "Update Can Change Your Personal Life",
    time: "03:04 PM",
    fullDate: "Dec 10, 2026, 03:04 PM",
    isStarred: false,
    isRead: false,
    initials: "LE",
    color:
      "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    labels: [
      {
        color: "bg-primary",
        name: "Important",
        pill: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
      },
    ],
    body: "Hi there,\n\nDon't miss out on this life-changing update. Check the link below.",
    attachments: [],
    folder: "inbox",
  },
] as any;

export default function EmailDemo({
  variant = "default",
  color = "primary",
}: {
  variant?: EmailVariant;
  color?: EmailColor | string;
}) {
  const isGlass = variant === "glass" || variant === "liquid-glass";

  return (
    <div
      className={cn(
        "w-full transition-all duration-500 relative flex items-center justify-center overflow-hidden",
        isGlass
          ? "p-0 -my-6 -mx-4 w-[calc(100%+2rem)] min-w-[calc(100%+2rem)] max-w-none"
          : "w-full"
      )}
    >
      <LiquidGlassSvgFilter />
      {isGlass && (
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center pointer-events-none z-0"
          style={{
            backgroundImage:
              'url("/demo-media/render-bot-cube.webp")',
          }}
        />
      )}
      {isGlass && (
        <div className="absolute inset-0 bg-black/25 pointer-events-none z-0" />
      )}
      <div className={cn("w-full relative z-10", isGlass && "p-4 sm:p-8")}>
        <EmailApp
          key={`${variant}-${color}`} // Force re-render to reset email states if user is testing heavily
          variant={variant}
          color={color}
          initialEmails={sampleEmails}
        />
      </div>
    </div>
  );
}
