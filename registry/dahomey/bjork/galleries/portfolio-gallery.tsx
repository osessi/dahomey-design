"use client"

/**
 * Portfolio gallery, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { useEffect, useState } from "react"
import { useTheme } from "../_core/dahomey-theme"
import { cn } from "@/lib/utils"

interface PortfolioGalleryProps {
  title?: string;
  archiveButton?: {
    text: string;
    href: string;
  };
  images?: Array<{
    src: string;
    alt: string;
    title?: string;
  }>;
  className?: string;
  maxHeight?: number;
  spacing?: string;
  onImageClick?: (index: number) => void;
  tone?: "dark" | "light";
  thumbnailMode?: boolean;
  /**
   * Whether to pause marquee animation on hover (mobile only)
   * @default true
   */
  pauseOnHover?: boolean;
  /**
   * Number of times to repeat the content in marquee (mobile only)
   * @default 4
   */
  marqueeRepeat?: number;
}

export function PortfolioGallery({
  title = "Browse my creative library",
  archiveButton = {
    text: "View archives",
    href: "/work"
  },
  images: customImages,
  className = "",
  maxHeight = 120,
  spacing = "-space-x-72 md:-space-x-80",
  onImageClick,
  tone,
  thumbnailMode = false,
  pauseOnHover = true,
  marqueeRepeat = 4
}: PortfolioGalleryProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [mounted, setMounted] = useState(false)
  const reduce = useReducedMotion()
  const { resolvedTheme } = useTheme()
  const isLight = tone ? tone === "light" : mounted && resolvedTheme === "light"
  const palette = {
    section: isLight ? "text-[var(--foreground)]" : "text-[var(--foreground)]",
    shell: isLight
      ? "border-[var(--border)] bg-[var(--card)]"
      : "border-[var(--border)] bg-[var(--card)]",
    eyebrow: isLight ? "text-[var(--foreground)]/60" : "text-[var(--foreground)]/38",
    title: isLight ? "text-[var(--foreground)]" : "text-[var(--foreground)]",
    button: isLight
      ? "bg-[var(--surface-2)] text-[var(--foreground)] hover:bg-[var(--surface-3)]"
      : "bg-[var(--surface-3)] text-[var(--foreground)] hover:bg-[var(--surface-3)]",
    imageRing: isLight ? "ring-[var(--border)]" : "ring-[var(--border)]",
    imageShadow: isLight
      ? `color-mix(in srgb, var(--primary) 4%, transparent) 0.796192px 0px 0.796192px 0px,
         color-mix(in srgb, var(--primary) 6%, transparent) 2.41451px 0px 2.41451px 0px,
         color-mix(in srgb, var(--primary) 10%, transparent) 6.38265px 0px 6.38265px 0px,
         color-mix(in srgb, var(--primary) 16%, transparent) 20px 0px 20px 0px`
      : `rgba(0, 0, 0, 0.04) 0.796192px 0px 0.796192px 0px,
         rgba(0, 0, 0, 0.10) 2.41451px 0px 2.41451px 0px,
         rgba(0, 0, 0, 0.20) 6.38265px 0px 6.38265px 0px,
         rgba(0, 0, 0, 0.42) 20px 0px 20px 0px`,
  }

  useEffect(() => {
    setMounted(true)
  }, [])
  
  const defaultImages = [
    {
      src: "/demo-media/render-mouse.webp",
      alt: "SaaS Dashboard Design",
    },
    {
      src: "/demo-media/render-bot-drone.webp",
      alt: "Web Development",
    },
    {
      src: "/demo-media/render-cowrie.webp",
      alt: "E-Commerce Platform",
    },
    {
      src: "/demo-media/render-trophy.webp",
      alt: "Mobile App Design",
    },
    {
      src: "/demo-media/render-rosette.webp",
      alt: "Brand Identity",
    },
    {
      src: "/demo-media/render-hut.webp",
      alt: "Marketing Campaign",
    },
    {
      src: "/demo-media/render-bell.webp",
      alt: "Product Photography",
    },
    {
      src: "/demo-media/render-bulb.webp",
      alt: "Packaging Design",
    },
    {
      src: "/demo-media/render-cowrie.webp",
      alt: "Tech Innovation",
    },
    {
      src: "/demo-media/render-rosette.webp",
      alt: "Future Vision",
    },
  ]
  
  const images = customImages || defaultImages

  return (
    <section
      aria-label={title}
      className={cn(
        "relative px-4",
        thumbnailMode ? "min-h-[560px] py-8" : "min-h-[620px] py-16",
        palette.section,
        className
      )}
      id="archives"
    >
      <div className={cn("relative mx-auto max-w-7xl overflow-hidden rounded-[12px] border", palette.shell)}>
        {/* Header Section */}
        <div className={cn("relative z-10 px-8 text-center", thumbnailMode ? "pb-4 pt-10" : "pb-8 pt-14")}>
          <p className={cn("mb-4 font-mono text-[11px] uppercase tracking-[0.18em]", palette.eyebrow)}>
            Archive
          </p>
          <h2 className={cn("text-balance text-4xl font-semibold leading-[0.95] md:text-6xl", thumbnailMode ? "mb-5" : "mb-8", palette.title)}>{title}</h2>

          <Link
            href={archiveButton.href}
            className={cn(
              "group inline-flex items-center gap-3 rounded-full px-6 py-3 text-sm font-medium transition-colors",
              thumbnailMode ? "mb-8" : "mb-20",
              palette.button
            )}
          >
            <span>{archiveButton.text}</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {thumbnailMode && (
          <div className="relative h-[250px] -mt-5 -mb-16 overflow-hidden">
            <div className="absolute left-1/2 top-12 flex -translate-x-1/2 items-end -space-x-44">
              {images.slice(0, 6).map((image, index) => {
                const middle = 3;
                const distanceFromMiddle = Math.abs(index - middle);

                return (
                  <div
                    key={`thumbnail-${index}`}
                    className={cn(
                      "relative aspect-video w-64 shrink-0 overflow-hidden rounded-[12px] ring-1",
                      palette.imageRing
                    )}
                    style={{
                      zIndex: images.length - index,
                      transform: `perspective(5000px) rotateY(-45deg) translateY(${-96 + distanceFromMiddle * 16}px)`,
                      boxShadow: palette.imageShadow,
                    }}
                  >
                    <img
                      src={image.src || "/placeholder.svg"}
                      alt={image.alt}
                      className="h-full w-full object-cover object-left-top"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Desktop 3D overlapping layout - hidden on mobile */}
        <div className={cn("relative overflow-hidden", thumbnailMode ? "hidden" : "hidden h-[400px] -mb-[200px] md:block")}>
          <div className={`flex ${spacing} ${thumbnailMode ? "pb-8 pt-4" : "pb-8 pt-40"} items-end justify-center`}>
            {images.map((image, index) => {
              // Calculate stagger height - peak in middle, descending to edges
              const totalImages = images.length
              const middle = Math.floor(totalImages / 2)
              const distanceFromMiddle = Math.abs(index - middle)
              const staggerOffset = maxHeight - distanceFromMiddle * 20

              const zIndex = totalImages - index

              const isHovered = hoveredIndex === index
              const isOtherHovered = hoveredIndex !== null && hoveredIndex !== index

              // When hovering: hovered card moves to consistent top position, others move to baseline
              const yOffset = thumbnailMode
                ? isHovered
                  ? -190
                  : isOtherHovered
                    ? -80
                    : -staggerOffset - 110
                : isHovered
                  ? -120
                  : isOtherHovered
                    ? 0
                    : -staggerOffset

              return (
                <motion.div
                  key={index}
                  className="group cursor-pointer flex-shrink-0"
                  style={{
                    zIndex: zIndex,
                  }}
                  initial={
                    reduce
                      ? false
                      : {
                          transform: `perspective(5000px) rotateY(-45deg) translateY(200px)`,
                          opacity: 0,
                        }
                  }
                  animate={{
                    transform: `perspective(5000px) rotateY(-45deg) translateY(${yOffset}px)`,
                    opacity: 1,
                  }}
                  transition={{
                    duration: reduce ? 0 : 0.2, // Much faster hover animation
                    delay: reduce ? 0 : index * 0.05, // Faster entrance stagger
                    ease: [0.25, 0.1, 0.25, 1] as const,
                  }}
                  onHoverStart={() => setHoveredIndex(index)}
                  onHoverEnd={() => setHoveredIndex(null)}
                  onClick={() => onImageClick?.(index)}
                >
                  <div
                    className={cn(
                      "relative aspect-video w-64 overflow-hidden rounded-[12px] ring-1 transition-transform duration-300 group-hover:scale-105 md:w-80 lg:w-96",
                      palette.imageRing
                    )}
                    style={{
                      boxShadow: palette.imageShadow,
                    }}
                  >
                    <img
                      src={image.src || "/placeholder.svg"}
                      alt={image.alt}
                      className="w-full h-full object-cover object-left-top"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Mobile marquee layout */}
        <div className="block md:hidden relative pb-8">
          <div
            className={cn(
              "group flex overflow-hidden p-2 [--duration:40s] [--gap:1rem] [gap:var(--gap)]",
              "flex-row"
            )}
          >
            {Array(marqueeRepeat)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex shrink-0 justify-around [gap:var(--gap)]",
                    "animate-marquee flex-row motion-reduce:animate-none",
                    {
                      "group-hover:[animation-play-state:paused]": pauseOnHover,
                    }
                  )}
                >
                  {images.map((image, index) => (
                    <div
                      key={`${i}-${index}`}
                      className="group cursor-pointer flex-shrink-0"
                      onClick={() => onImageClick?.(index)}
                    >
                      <div
                        className={cn(
                          "relative aspect-video w-64 overflow-hidden rounded-[12px] ring-1 transition-transform duration-300 group-hover:scale-105",
                          palette.imageRing
                        )}
                        style={{
                          boxShadow: palette.imageShadow,
                        }}
                      >
                        <img
                          src={image.src || "/placeholder.svg"}
                          alt={image.alt}
                          className="w-full h-full object-cover object-left-top"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}
