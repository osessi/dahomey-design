"use client";

/**
 * Carousel Navigator (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CarouselNavigator } from "@/registry/dahomey/watermelon/carousel-navigator";
import { useState, useEffect } from "react";

const customThemes = [
  {
    bg: "bg-background",
    button: "bg-foreground",
    dot: "bg-primary",
    progress: "bg-primary",
  },
  {
    bg: "bg-primary",
    button: "bg-primary",
    dot: "bg-primary",
    progress: "bg-primary",
  },
  {
    bg: "bg-brand-3",
    button: "bg-brand-3",
    dot: "bg-brand-3",
    progress: "bg-brand-3",
  },
  {
    bg: "bg-primary",
    button: "bg-primary",
    dot: "bg-primary",
    progress: "bg-primary",
  },
];

export default function CarouselNavigatorDemo() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const totalSlides = 4;
  const autoDelay = 4000;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, autoDelay);
    return () => clearInterval(timer);
  }, [currentIndex]);

  return (
    <div className="flex justify-center items-center">
      <CarouselNavigator
        totalSlides={totalSlides}
        autoDelay={autoDelay}
        themes={customThemes}
        currentIndex={currentIndex}
        onIndexChange={setCurrentIndex}
      />
    </div>
  );
}