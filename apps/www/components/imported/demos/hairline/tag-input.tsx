"use client";

/**
 * Tag input demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { TagInput, type TagInputTag } from "@/registry/dahomey/hairline/tag-input";
import "./_sounds";

export default function Demo() {
const [tags, setTags] = useState<TagInputTag[]>([]);
  return (
    <div className="flex w-full flex-col items-center gap-4">
<TagInput
  value={tags}
  onValueChange={setTags}
  label="Invite by email"
  placeholder="Names or emails"
  separators={/[\s,;]+/}
  normalize={(v) => v.toLowerCase()}
  validate={(v) => (/^\S+@\S+\.\S+$/.test(v) ? null : `“${v}” isn’t an email address`)}
/>
    </div>
  );
}
