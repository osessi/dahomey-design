"use client";

/**
 * Figma Comment demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import FigmaComment from "@/registry/dahomey/smoothui/figma-comment";
import { getImageKitUrl } from "@/registry/dahomey/smoothui/lib/smoothui-data";
import { somePeople } from "@/registry/dahomey/smoothui/lib/smoothui-data/people";

const [PERSON] = somePeople(1, 11);

export default function FigmaCommentDemo() {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-8 p-8">
      <FigmaComment
        authorName={PERSON.name}
        avatarAlt={PERSON.name}
        avatarUrl={getImageKitUrl(`${PERSON.avatar}`, {
          format: "auto",
          height: 48,
          quality: 85,
          width: 48,
        })}
        message="What happens if we adjust this to handle a light and dark mode? I'm not sure if we're ready to handle..."
        timestamp="Just now"
        width={200}
      />
    </div>
  );
}
