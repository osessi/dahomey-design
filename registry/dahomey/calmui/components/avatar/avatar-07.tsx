/**
 * Avatar Shapes, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Avatar, AvatarFallback, AvatarImage } from "@/components/dahomey/avatar";

const shapes = [
  { name: "circle", className: "rounded-full after:rounded-full" },
  { name: "rounded", className: "rounded-lg after:rounded-lg" },
  { name: "square", className: "rounded-none after:rounded-none" },
];

export default function AvatarShapesDemo() {
  return (
    <div className="flex items-center gap-4">
      {shapes.map((shape) => (
        <Avatar className={shape.className} key={shape.name} size="lg">
          <AvatarImage
            alt="Portrait de Koffi Mensah"
            className={shape.className}
            src="/demo-media/avatars/bot-drone.webp"
          />
          <AvatarFallback className={shape.className}>CN</AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
}
