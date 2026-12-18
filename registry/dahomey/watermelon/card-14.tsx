'use client';

/**
 * Carte de sollicitation, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react';

import type { LucideIcon } from 'lucide-react';
import { SparklesIcon, XIcon } from 'lucide-react';

import { Button } from '@/components/dahomey/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/dahomey/card';

type PromoCard = {
  ctaLabel: string;
  icon: LucideIcon;
  message: string;
  title: string;
};

const promoCard: PromoCard = {
  ctaLabel: 'Book a review',
  icon: SparklesIcon,
  message:
    'Share your early direction, open questions, or rough ideas and we will help shape them into a clearer next step.',
  title: 'Need feedback on a concept?',
};

const Card14 = () => {
  const [isActive, setIsActive] = useState<boolean>(true);
  const Icon = promoCard.icon;

  if (!isActive) return null;

  return (
    <Card className="border-border/70 relative max-w-lg">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsActive(false)}
        className="absolute top-2 right-2 rounded-full"
      >
        <XIcon className="size-4" />
        <span className="sr-only">Close</span>
      </Button>
      <CardHeader className="items-center pb-3 text-center">
        <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Icon className="size-5" />
        </div>
        <CardTitle>{promoCard.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-center">
        <p className="text-muted-foreground text-sm leading-6">
          {promoCard.message}
        </p>
        <Button className="self-center bg-primary text-background shadow-[inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-2px_4px_rgba(0,0,0,0.18),0_8px_18px_rgba(14,165,233,0.24)] hover:bg-primary">
          {promoCard.ctaLabel}
        </Button>
      </CardContent>
    </Card>
  );
};

export default Card14;
