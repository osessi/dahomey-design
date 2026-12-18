"use client"

/**
 * Animated status badge, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, useEffect } from "react"
import { AnimatePresence, useReducedMotion } from "motion/react"
import { Loader2 } from "lucide-react";
import { Rosette as Check } from "../kit/rosette";
import { BjorkBadge } from "../primitives/badge"
import { cn } from "@/lib/utils"

interface AnimatedStatusBadgeProps {
  trigger: boolean
  onAnimationComplete?: () => void
  className?: string
}

export function AnimatedStatusBadge({ 
  trigger, 
  onAnimationComplete,
  className = ""
}: AnimatedStatusBadgeProps) {
  const [isAnimating, setIsAnimating] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const reduce = useReducedMotion()

  const startAnimation = () => {
    setIsAnimating(true)
    setIsCompleted(false)
    setTimeout(() => {
      setIsAnimating(false)
      setTimeout(() => {
        setIsCompleted(true)
        // Make completed badge disappear after 3 seconds
        setTimeout(() => {
          setIsCompleted(false)
          if (onAnimationComplete) {
            onAnimationComplete()
          }
        }, 3000)
      }, 300) // Delay the appearance of "Completed" badge
    }, 3000) // Animation duration
  }

  useEffect(() => {
    if (!isAnimating && !isCompleted) {
      setIsCompleted(false)
    }
  }, [isAnimating, isCompleted])

  useEffect(() => {
    if (trigger) {
      startAnimation()
    }
  }, [trigger])

  return (
    <>
      <AnimatePresence>
        {isAnimating && (
          <BjorkBadge
            variant="outline"
            className={cn(
              "absolute right-0 top-0 z-0 border-[var(--primary)]/28 bg-[var(--primary)]/12 text-xs font-medium text-[var(--primary)] dark:text-[var(--primary)]",
              className
            )}
            initial={reduce ? false : { y: 40, opacity: 1 }}
            animate={{ y: -32, opacity: 1 }}
            exit={{
              y: [-37, 40], // First go up 5px, then slide down
              opacity: [1, 1, 0], // Maintain opacity until the end of the animation
              scale: [1, 0.8, 0.8], // Scale down as it starts to disappear
            }}
            transition={{
              duration: reduce ? 0 : 0.5,
              times: [0, 0.2, 1], // Timing for the exit animation stages
              ease: "easeInOut" as const,
            }}
          >
            <Loader2 className={cn("h-3 w-3 mr-1", !reduce && "animate-spin")} />
            <span>Running</span>
          </BjorkBadge>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isCompleted && (
          <BjorkBadge
            variant="accent"
            className={cn(
              "absolute right-0 top-0 z-0 text-xs font-medium",
              className
            )}
            initial={reduce ? false : { y: 40, opacity: 1 }}
            animate={{ y: -32, opacity: 1 }}
            exit={{
              y: [-37, 40], // First go up 5px, then slide down
              opacity: [1, 1, 0], // Maintain opacity until the end of the animation
              scale: [1, 0.8, 0.8], // Scale down as it starts to disappear
            }}
            transition={{
              duration: reduce ? 0 : 0.5,
              times: [0, 0.2, 1], // Timing for the exit animation stages
              ease: "easeInOut" as const,
            }}
          >
            <Check className="h-3 w-3 mr-1" />
            <span>Completed</span>
          </BjorkBadge>
        )}
      </AnimatePresence>
    </>
  )
}
