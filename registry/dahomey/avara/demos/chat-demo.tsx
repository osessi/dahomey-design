"use client";

/**
 * Chat, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ChatApp, { ChatColor, ChatVariant } from "../blocks/Chat";

const sampleCurrentUser = {
  avatar: "/demo-media/render-orb.webp",
  status: "online",
};

const sampleContactsData = [
  {
    id: 1,
    name: "Felecia Rower",
    message: "I will purchase it for sure. 👍",
    date: "Mar 13",
    unread: 1,
    status: "offline",
    avatar: "/demo-media/render-mouse.webp",
  },
  {
    id: 2,
    name: "Adalberto Granzin",
    message: "If it takes long you can mail me a...",
    date: "Mar 12",
    unread: 0,
    status: "offline",
    initials: "AG",
    color: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
  },
  {
    id: 3,
    name: "Zenia Jacobs",
    message: "Thank you, looking forward to it.",
    date: "Dec 13",
    unread: 0,
    status: "online",
    initials: "ZJ",
    color: "bg-destructive/15 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
  },
  {
    id: 4,
    name: "Miguel Guelff",
    message: "Can we schedule a meeting for tomorrow?",
    date: "Dec 11",
    unread: 0,
    status: "online",
    avatar: "/demo-media/render-hut.webp",
  },
] as any;

export default function ChatDemo({
  variant = "default",
  color = "primary",
}: {
  variant?: ChatVariant;
  color?: ChatColor | string;
}) {
  const isGlass = variant === "glass" || variant === "liquid-glass";
  const chat = (
    <ChatApp
      key={`${variant}-${color}`}
      variant={variant}
      color={color as any}
      currentUser={sampleCurrentUser}
      contactsData={sampleContactsData}
    />
  );

  // The glass shells need a photo behind them to read.
  if (isGlass) {
    return (
      <div className="w-full transition-all duration-500 relative flex items-center justify-center overflow-hidden p-0 -my-6 -mx-4 w-[calc(100%+2rem)] min-w-[calc(100%+2rem)] max-w-none">
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center pointer-events-none z-0"
          style={{
            backgroundImage:
              'url("/demo-media/render-bot-cube.webp")',
          }}
        />
        <div className="absolute inset-0 bg-black/20 pointer-events-none z-0" />
        <div className="w-full relative z-10 p-4 sm:p-8">{chat}</div>
      </div>
    );
  }

  // White, shadowed shells sit on the stone stage so their shadow reads.
  return (
    <div className="w-full">
      <div className="mx-auto w-full">
        {chat}
      </div>
    </div>
  );
}
