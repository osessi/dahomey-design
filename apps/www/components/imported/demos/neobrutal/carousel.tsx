"use client";

/**
 * Carousel demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Card, CardContent } from "@/registry/dahomey/neobrutal/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/dahomey/neobrutal/carousel";

const slides = [
  {
    eyebrow: "Template",
    title: "Portfolio",
    detail: "A project-focused landing page with clear case-study navigation.",
    className: "bg-primary text-primary-foreground",
  },
  {
    eyebrow: "Component",
    title: "Command menu",
    detail: "Searchable actions with keyboard navigation and honest local feedback.",
    className: "bg-surface-1 text-foreground",
  },
  {
    eyebrow: "Theme",
    title: "Mono preset",
    detail: "Hard shadows, strong borders, and a complete light and dark token pair.",
    className: "bg-primary text-primary-foreground",
  },
];

export default function CarouselDemo() {
  return (
    <div className="w-full max-w-md px-12">
      <Carousel className="w-full" aria-label="Featured registry examples">
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide.title}>
              <div className="p-1">
                <Card className={`h-full overflow-hidden p-0 shadow-none ${slide.className}`}>
                  <CardContent className="flex aspect-[4/3] flex-col items-start justify-between gap-6 p-5">
                    <span className="rounded-[6px] border-2 border-current px-2 py-1 text-xs font-bold uppercase tracking-wide">
                      {slide.eyebrow}
                    </span>
                    <div>
                      <h3 className="text-2xl font-bold">{slide.title}</h3>
                      <p className="mt-2 text-sm leading-6">{slide.detail}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}
