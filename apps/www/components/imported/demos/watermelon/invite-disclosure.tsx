"use client";

/**
 * Invite Disclosure (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { InviteDisclosure } from "@/registry/dahomey/watermelon/invite-disclosure";
import { FolderClosed as FaFolderClosed } from "lucide-react";
import { DraftingCompass as LuDraftingCompass } from "lucide-react";
import { Zap as BiSolidZap } from "lucide-react";
import { Screwdriver as PiScrewdriverBold } from "lucide-react";

const items = [
    {
        id: '1',
        title: 'Sonora Repository',
        description: 'Contribute to the code repository',
        icon: <FaFolderClosed className="w-4 h-4 text-muted-foreground" />,
        hasUpdate: true,
    },
    {
        id: '2',
        title: 'Design Tokens',
        description: 'Collaborate on design tokens',
        icon: <LuDraftingCompass className="w-5 h-5 text-muted-foreground" />,
        hasUpdate: true,
    },
    {
        id: '3',
        title: 'Motion Kit',
        description: 'Contribute to motion components',
        icon: <BiSolidZap className="w-5 h-5 text-muted-foreground" />,
    },
    {
        id: '4',
        title: 'Build Tools',
        description: 'Explore build tools & pipeline',
        icon: <PiScrewdriverBold className="w-5 h-5 text-muted-foreground" />,
    },
];

function InviteDisclosureDemo() {

    return (
        <div className="flex items-center justify-center">
            <InviteDisclosure title={'Invites'}
                badgeCount={2}
                invites={items} />
        </div>
    );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="invite-disclosure">
      <InviteDisclosureDemo />
    </ScopedLayoutGroup>
  );
}
