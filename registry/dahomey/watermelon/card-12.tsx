'use client';

/**
 * Carte produit, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react';

import { HeartIcon } from 'lucide-react';

import { Badge } from '@/components/dahomey/badge';
import { Button } from '@/components/dahomey/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/dahomey/card';

import { cn } from '@/lib/utils';

type ProductCard = {
  colorLabel: string;
  description: string;
  imageAlt: string;
  imageSrc: string;
  price: string;
  sizeLabel: string;
  title: string;
};

const product: ProductCard = {
  colorLabel: 'Crimson / White',
  description:
    'A lightweight everyday runner with a bold profile, cushioned sole, and a shape that works on and off the track.',
  imageAlt: 'Red running shoe on red background',
  imageSrc:
    '/demo-media/render-rocket.webp',
  price: '$84.00',
  sizeLabel: 'EU 39',
  title: 'Velocity Run One',
};

const Card12 = () => {
  const [liked, setLiked] = useState<boolean>(false);

  return (
    <div className="relative max-w-md overflow-hidden rounded-xl">
      <div className="relative h-72">
        <img
          src={product.imageSrc}
          alt={product.imageAlt}
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-foreground/10 via-transparent to-transparent" />
      </div>
      <Button
        size="icon"
        onClick={() => setLiked((current) => !current)}
        className="absolute top-4 right-4 rounded-full border border-background/60 bg-surface-1/85 text-foreground backdrop-blur-sm hover:bg-surface-1"
      >
        <HeartIcon
          className={cn(
            'size-4',
            liked ? 'fill-destructive stroke-destructive' : 'stroke-current',
          )}
        />
        <span className="sr-only">Like</span>
      </Button>
      <Card className="rounded-t-none border-none shadow-none">
        <CardHeader className="space-y-2">
          <CardTitle>{product.title}</CardTitle>
          <CardDescription className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-border/70 bg-background/70 rounded-sm"
            >
              {product.sizeLabel}
            </Badge>
            <Badge
              variant="outline"
              className="border-border/70 bg-background/70 rounded-sm"
            >
              {product.colorLabel}
            </Badge>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground leading-6">
            {product.description}
          </p>
        </CardContent>
        <CardFooter className="justify-between gap-3 max-sm:flex-col max-sm:items-stretch">
          <div className="flex flex-col">
            <span className="text-muted-foreground text-sm font-medium uppercase">
              Price
            </span>
            <span className="text-2xl font-semibold">{product.price}</span>
          </div>
          <Button
            size="lg"
            className="bg-primary text-background hover:bg-primary"
          >
            Add to cart
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Card12;
