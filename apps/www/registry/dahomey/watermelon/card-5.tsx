/**
 * Carte média verticale, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from '@/components/dahomey/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/dahomey/card';

type MediaCard = {
  description: string;
  imageAlt: string;
  imageSrc: string;
  primaryAction: string;
  secondaryAction: string;
  title: string;
};

const mediaCard: MediaCard = {
  description:
    'A high-contrast abstract light painting with a darker palette and a more cinematic surface.',
  imageAlt: 'Red white and blue abstract light painting on black background',
  imageSrc:
    '/demo-media/render-bot-drone.webp',
  primaryAction: 'View Details',
  secondaryAction: 'Save Reference',
  title: 'Afterglow Motion',
};

const Card5 = () => {
  return (
    <Card className="border-border/70 bg-muted/10 max-w-md overflow-hidden pt-0">
      <CardContent className="px-0">
        <img
          src={mediaCard.imageSrc}
          alt={mediaCard.imageAlt}
          className="aspect-4/3 h-72 w-full object-cover"
        />
      </CardContent>
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-lg">{mediaCard.title}</CardTitle>
        <CardDescription className="leading-6">
          {mediaCard.description}
        </CardDescription>
      </CardHeader>
      <CardFooter className="border-border/60 gap-3 border-t pt-5 max-sm:flex-col max-sm:items-stretch">
        <Button className="bg-primary text-background hover:bg-primary">
          {mediaCard.primaryAction}
        </Button>
        <Button variant="outline">{mediaCard.secondaryAction}</Button>
      </CardFooter>
    </Card>
  );
};

export default Card5;
