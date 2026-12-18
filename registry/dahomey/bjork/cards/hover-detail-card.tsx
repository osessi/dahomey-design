"use client";

/**
 * Hover detail card, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { BjorkButton } from "../primitives/button";

interface HoverDetailCardProps {
  title?: string;
  subtitle?: string;
  images?: string[];
  primaryButton?: {
    text: string;
    color?: string;
    hoverColor?: string;
    textColor?: string;
  };
  secondaryButton?: {
    text: string;
    color?: string;
    hoverColor?: string;
    textColor?: string;
  };
  pills?: {
    left: {
      text: string;
      color?: string;
      textColor?: string;
    };
    sparkle?: {
      show: boolean;
      color?: string;
    };
    right: {
      text: string;
      color?: string;
      textColor?: string;
    };
  };
  enableAnimations?: boolean;
}

const defaultImages = [
  "/demo-media/render-bot-orb.webp",
  "/demo-media/render-bot-android.webp",
  "/demo-media/render-hut.webp",
  "/demo-media/render-rocket.webp",
  "/demo-media/render-rosette.webp",
  "/demo-media/render-bot-drone.webp",
  "/demo-media/render-bot-kinetic.webp",
  "/demo-media/render-fa-sign.webp",
  "/demo-media/render-bulb.webp",
  "/demo-media/render-headphones.webp",
];

export function HoverDetailCard({
  title = "Studio shots",
  subtitle = "52 tiles",
  images = defaultImages,
  primaryButton = {
    text: "Go to collection",
    color: "bg-[var(--primary)]",
    hoverColor: "hover:bg-[var(--primary)]",
    textColor: "text-[var(--foreground)]"
  },
  secondaryButton = {
    text: "Edit rules",
    color: "bg-[var(--surface-3)] dark:bg-[var(--background)]",
    hoverColor: "hover:bg-[var(--surface-3)] dark:hover:bg-[var(--card)]",
    textColor: "text-[var(--foreground)] dark:text-[var(--foreground)]"
  },
  pills = {
    left: {
      text: "1×1",
      color: "bg-[var(--primary)]/12",
      textColor: "text-[var(--primary)] dark:text-[var(--primary)]",
    },
    sparkle: {
      show: true,
      color: "bg-[var(--primary)]/12 text-[var(--primary)] dark:bg-[var(--background)] dark:text-[var(--primary)]",
    },
    right: {
      text: "Published",
      color: "bg-brand-3/12",
      textColor: "text-brand-3",
    },
  },
  enableAnimations = true
}: HoverDetailCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const shouldAnimate = enableAnimations && !shouldReduceMotion;

  // Animation variants
  const containerVariants = {
    hidden: { 
      opacity: 0, 
      y: 20,
      scale: 0.95
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 30,
        staggerChildren: 0.08,
        delayChildren: 0.1,
      }
    }
  };

  const imageVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.8,
      y: 10
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      transition: { 
        type: "spring" as const, 
        stiffness: 400, 
        damping: 25 
      }
    }
  };

  const contentVariants = {
    hidden: { 
      opacity: 0, 
      x: -25,
      scale: 0.95,
      filter: "blur(4px)",
    },
    visible: { 
      opacity: 1, 
      x: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: { 
        type: "spring" as const, 
        stiffness: 400, 
        damping: 28,
        mass: 0.6,
      }
    }
  };

  const bottomSectionVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.4,
      },
    },
  };

  const pillVariants = {
    hidden: { 
      opacity: 0, 
      x: -20,
      scale: 0.9,
      filter: "blur(3px)",
    },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        type: "spring" as const,
        stiffness: 450,
        damping: 25,
        mass: 0.5,
      },
    },
  };

  const textVariants = {
    hidden: { 
      opacity: 0, 
      y: 15,
      scale: 0.95,
      filter: "blur(4px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 30,
        mass: 0.7,
      },
    },
  };

  const pillSurfaceClass =
    "inline-flex h-8 min-w-8 items-center justify-center rounded-[12px] border border-current/15 px-3 text-center text-sm font-semibold leading-[1] dark:border-current/18";
  const iconPillSurfaceClass =
    "grid size-8 place-items-center rounded-[12px] border border-current/15 dark:border-current/18";

  return (
    <motion.div
      className="w-full max-w-md"
      initial={shouldAnimate ? "hidden" : "visible"}
      animate="visible"
      variants={shouldAnimate ? containerVariants : {}}
    >
      <motion.div 
        className="overflow-hidden rounded-[12px] border border-[color:var(--bjork-border-muted)] bg-[var(--surface-3)] text-[var(--foreground)] dark:bg-[var(--card)] dark:text-[var(--foreground)]"
        variants={shouldAnimate ? contentVariants : {}}
      >
        {/* Top Image Section */}
        <motion.div 
          className="relative border-b border-[var(--input)] bg-[var(--surface-3)] p-4 dark:border-[var(--border)] dark:bg-[var(--background)]"
          onHoverStart={() => setIsHovered(true)}
          onHoverEnd={() => setIsHovered(false)}
          variants={shouldAnimate ? contentVariants : {}}
        >
          <div className="grid grid-cols-5 gap-2 relative">
            {images.slice(0, 10).map((src, index) => (
              <motion.div
                key={index}
                className="relative aspect-square overflow-hidden rounded-lg"
                variants={shouldAnimate ? imageVariants : {}}
                custom={index}
                animate={{
                  scale: isHovered ? 0.85 : 1,
                }}
                transition={{
                  type: "spring" as const,
                  stiffness: 300,
                  damping: 25,
                }}
              >
                <img
                  src={src}
                  alt={`${title} ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            ))}
          </div>

          {/* Blur Overlay */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 bg-background/60 flex items-center justify-center"
              >
                {/* Buttons Container */}
                <div className="flex gap-3 mx-auto">
                  <BjorkButton
                    variant="accent"
                    size="sm"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{
                      type: "spring" as const,
                      stiffness: 400,
                      damping: 25,
                      delay: 0.1,
                    }}
                    className="h-8 px-3"
                  >
                    {primaryButton.text}
                  </BjorkButton>
                  <BjorkButton
                    variant="outline"
                    size="sm"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{
                      type: "spring" as const,
                      stiffness: 400,
                      damping: 25,
                      delay: 0.2,
                    }}
                    className="h-8 px-3"
                  >
                    {secondaryButton.text}
                  </BjorkButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Bottom Content Section */}
        <motion.div 
          className="p-4"
          variants={shouldAnimate ? bottomSectionVariants : {}}
        >
          {/* Bottom Pills and Content */}
          <motion.div 
            className="flex items-center justify-between mb-3"
            variants={shouldAnimate ? contentVariants : {}}
          >
            <motion.div 
              className="flex items-center gap-2"
              variants={shouldAnimate ? bottomSectionVariants : {}}
            >
              <motion.div 
                className={cn(pills.left.color, pills.left.textColor, pillSurfaceClass)}
                variants={shouldAnimate ? pillVariants : {}}
              >
                {pills.left.text}
              </motion.div>
              {pills.sparkle?.show && (
                <motion.div 
                  className={cn(pills.sparkle.color, iconPillSurfaceClass)}
                  variants={shouldAnimate ? pillVariants : {}}
                  whileHover={shouldAnimate ? { 
                    rotate: 15,
                    scale: 1.1,
                    transition: { type: "spring" as const, stiffness: 400, damping: 25 }
                  } : {}}
                >
                  <Sparkles className="size-3" aria-hidden="true" />
                </motion.div>
              )}
            </motion.div>
            <motion.div 
              className={cn(pills.right.color, pills.right.textColor, pillSurfaceClass)}
              variants={shouldAnimate ? pillVariants : {}}
            >
              {pills.right.text}
            </motion.div>
          </motion.div>

          {/* Title and Subtitle */}
          <motion.div
            variants={shouldAnimate ? bottomSectionVariants : {}}
          >
            <motion.h3 
              className="text-2xl font-bold text-foreground mb-1"
              variants={shouldAnimate ? textVariants : {}}
            >
              {title}
            </motion.h3>
            <motion.p 
              className="text-muted-foreground text-lg"
              variants={shouldAnimate ? textVariants : {}}
            >
              {subtitle}
            </motion.p>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
