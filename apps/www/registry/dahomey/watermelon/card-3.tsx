/**
 * Carte d'équipe, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CircleFadingPlusIcon } from 'lucide-react';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/dahomey/avatar';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/dahomey/card';

type TeamMember = {
  fallback: string;
  imageAlt: string;
  name: string;
  role: string;
  src: string;
};

const members: readonly TeamMember[] = [
  {
    fallback: 'MC',
    imageAlt: 'Maya Chen',
    name: 'Maya Chen',
    role: 'Product Designer',
    src: '/demo-media/render-camera.webp',
  },
  {
    fallback: 'EL',
    imageAlt: 'Ethan Lewis',
    name: 'Ethan Lewis',
    role: 'Frontend Engineer',
    src: '/demo-media/render-cup.webp',
  },
  {
    fallback: 'AP',
    imageAlt: 'Ava Patel',
    name: 'Ava Patel',
    role: 'Brand Strategist',
    src: '/demo-media/render-bell.webp',
  },
] as const;

const Card3 = () => {
  return (
    <Card className="border-border/70 w-full max-w-lg">
      <CardHeader>
        <CardTitle>Project Team</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          className="border-border/50 bg-muted/15 hover:bg-muted/25 flex items-center gap-4 rounded-lg border border-dashed px-4 py-3 text-left transition-colors"
        >
          <CircleFadingPlusIcon className="text-muted-foreground size-5" />
          <span className="text-sm font-semibold">Invite teammate</span>
        </button>
        {members.map((member) => (
          <div
            key={member.name}
            className="border-border/45 bg-background/70 flex items-center gap-4 rounded-lg border px-4 py-3"
          >
            <Avatar>
              <AvatarImage src={member.src} alt={member.imageAlt} />
              <AvatarFallback className="text-xs">
                {member.fallback}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">{member.name}</span>
              <span className="text-muted-foreground text-sm">
                {member.role}
              </span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default Card3;
