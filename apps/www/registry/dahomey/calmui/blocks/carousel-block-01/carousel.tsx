/**
 * Carousel Block 01, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Link from "next/link";
import { Button } from "@/components/dahomey/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../primitives/carousel";

const images = [
  "/demo-media/render-magnifier.webp",
  "/demo-media/render-stool.webp",
  "/demo-media/render-mask.webp",
  "/demo-media/render-jar.webp",
  "/demo-media/render-stool.webp",
];

export default function CarouselDemo() {
  return (
    <div className="mx-auto max-w-5xl px-14 py-20">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-medium text-3xl tracking-tight">Studio objects</h2>
          <p className="mt-2 text-pretty text-lg text-muted-foreground leading-snug">
            A curated collection of 3D object renders
          </p>
        </div>
        <Button className="max-sm:hidden" size="sm" variant="outline">
          <Link href="#" target="_blank">
            View all
          </Link>
        </Button>
      </div>
      <Carousel className="mt-6 w-full" opts={{ loop: true, align: "start" }}>
        <CarouselContent>
          {images.map((image, index) => (
            <CarouselItem
              className="basis-1/2 md:basis-1/3 lg:basis-1/4"
              key={index}
            >
              <div className="p-1">
                <div className="aspect-square">
                  <img className="rounded-lg object-cover" src={image} />
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="mt-4 flex items-center justify-between sm:justify-end">
          <div className="flex items-center justify-end gap-1.5">
            <CarouselPrevious className="-left-10 max-md:static max-md:translate-y-0" />
            <CarouselNext className="-right-10 max-md:static max-md:translate-y-0" />
          </div>

          <Button className="sm:hidden" size="sm" variant="outline">
            <Link href="#">View all</Link>
          </Button>
        </div>
      </Carousel>
    </div>
  );
}
