/**
 * Illustration de notifications en éventail, from flexnative (https://ui.flexnative.com/blocks).
 * Copyright (c) 2026 Felipe Menezes. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Avatar, AvatarFallback, AvatarImage } from '@/components/dahomey/avatar'
import { Card } from '@/components/dahomey/card'

export function Spot02() {
  return (
    <div className="relative flex h-40 w-full items-center justify-center">
      <div className="relative h-28 w-56">
        <Card className="absolute top-0 left-1/2 h-16 w-44 -translate-x-1/2 scale-90 gap-0 p-0 opacity-40 shadow-none" />
        <Card className="absolute top-3 left-1/2 h-16 w-50 -translate-x-1/2 scale-95 gap-0 p-0 opacity-70 shadow-none" />

        <Card className="absolute top-8 left-1/2 w-56 -translate-x-1/2 flex-row items-center gap-3 p-3 shadow-none">
          <Avatar className="size-9">
            <AvatarImage
              src="/demo-media/avatars/bot-capsule.webp"
              alt=""
            />
            <AvatarFallback>AA</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm leading-tight font-medium">Afi Agbo</span>
            <span className="text-muted-foreground text-xs leading-tight">
              mentioned you in Design review
            </span>
          </div>
        </Card>
      </div>
    </div>
  )
}
