"use client";

/**
 * Étiquettes amovibles demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  Tag,
  TagGroup,
  TagGroupLabel,
  TagListView,
} from "@/registry/dahomey/vipui/ui/tag-group";

const initialTags = ["Design", "Engineering", "Research"];

function TagGroupDemo() {
  const [tags, setTags] = useState(initialTags);
  return (
    <TagGroup
      onRemove={(keys) =>
        setTags((current) => current.filter((tag) => !keys.has(tag)))
      }
    >
      <TagGroupLabel>Topics</TagGroupLabel>
      <TagListView
        items={tags.map((name) => ({ id: name, name }))}
        renderEmptyState={() => (
          <span className="text-sm text-muted-foreground">No topics left.</span>
        )}
      >
        {(item) => <Tag id={item.id}>{item.name}</Tag>}
      </TagListView>
    </TagGroup>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Étiquettes amovibles</h2>
      <TagGroupDemo />
    </>
  );
}
