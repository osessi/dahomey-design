"use client";

/**
 * Notion Avatar : sourcils
 * Notion Avatar Maker by Mayandev (Phillip Zou), illustrations by Felix Wong (Noto avatar pack), CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/). The app's own code (MIT) is not reused.
 * Source: https://github.com/Mayandev/notion-avatar at 7c31240.
 * Adapted for Dahomey Design: paths. See THIRD_PARTY.md.
 */

import { NotionAvatarGallery, type NotionAvatarGalleryProps } from "./notion-avatar-gallery";

/** Toutes les pièces « sourcils » de Notion Avatar Maker, sur le même avatar. */
export function NotionAvatarEyebrows(props: Omit<NotionAvatarGalleryProps, "part">) {
  return <NotionAvatarGallery part="eyebrows" {...props} />;
}
