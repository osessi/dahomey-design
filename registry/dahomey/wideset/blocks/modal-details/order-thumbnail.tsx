'use client';

/**
 * Details modal, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): product picture tile (116px, outlined); Wideset's Thumbnail is internal and stops at 40px.
import type { IconComponent as RemixiconComponentType } from "../../lib/icons";

/**
 * The record's picture: Figma's Order Badge, a 116px outlined tile. A block ships no binary
 * assets, so an icon of the product stands in for the photo.
 */
export function OrderThumbnail({ icon: Icon }: { icon: RemixiconComponentType }) {
  return (
    // Figma's stroke (#ddd) and radius (12px) are unbound: Static/Stroke/Base and Container/md.
    <div
      aria-hidden="true"
      className="border-ws-static-base rounded-ws-container-md text-ws-static-subtle flex size-[7.25rem] shrink-0 items-center justify-center border"
    >
      <Icon className="size-ws-18" />
    </div>
  );
}
