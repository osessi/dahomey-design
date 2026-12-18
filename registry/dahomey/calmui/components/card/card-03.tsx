/**
 * Card with Image, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "@/components/dahomey/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/dahomey/card";

export default function CardImageDemo() {
  return (
    <Card className="w-[320px]">
      <img
        alt="Abstract 3D shapes"
        className="aspect-video w-full object-cover"
        src="/demo-media/render-cup.webp"
      />
      <CardHeader>
        <CardTitle>Design systems</CardTitle>
        <CardDescription>
          Build consistent interfaces with reusable components.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button className="w-full">Read more</Button>
      </CardFooter>
    </Card>
  );
}
