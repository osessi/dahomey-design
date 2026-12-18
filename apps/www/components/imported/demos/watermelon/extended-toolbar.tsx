"use client";

/**
 * Extended Toolbar (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ExtendedToolbar } from "@/registry/dahomey/watermelon/extended-toolbar";
import { MessageSquare as BsChatLeftFill, Archive as BsFillArchiveFill, Inbox as BsFillInboxFill, Pin as BsFillPinAngleFill, Trash as BsTrash3Fill } from "lucide-react";
import { Image as IoImage } from "lucide-react";
import { Tag as AiFillTag } from "lucide-react";
import { Forward as PiShareFatFill } from "lucide-react";

export default function ExtendedToolbarDemo() {
  return (
    <ExtendedToolbar
      primaryItems={[
        { icon: BsFillInboxFill, label: 'Inbox' },
        { icon: BsChatLeftFill, label: 'Chat' },
        { icon: BsFillPinAngleFill, label: 'Pin' },
        { icon: AiFillTag, label: 'Tag' },
      ]}
      secondaryItems={[
        { icon: IoImage, label: 'Image' },
        { icon: BsFillArchiveFill, label: 'Archive' },
        { icon: PiShareFatFill, label: 'Share' },
        { icon: BsTrash3Fill, label: 'Delete' },
        
      ]}
    />
  );
}
