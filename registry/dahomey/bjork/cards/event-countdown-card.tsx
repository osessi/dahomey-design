"use client"

/**
 * Event countdown card, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Calendar, Clock, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { BjorkBadge } from "../primitives/badge"
import { BjorkButton } from "../primitives/button"
import { BjorkCard } from "../primitives/card"

interface EventCountdownCardProps {
  title?: string
  date?: Date
  image?: string
  attendees?: number
  onJoin?: () => void
  enableAnimations?: boolean
  className?: string
}

export function EventCountdownCard({
  title = "Atelier produit et IA",
  date,
  image = "/demo-media/render-laptop.webp", // Tech meetup/workshop
  attendees = 42,
  onJoin,
  enableAnimations = true,
  className,
}: EventCountdownCardProps) {
  // Stable event date - only calculate once when no date prop is provided
  const [eventDate] = useState(() => 
    date || new Date(Date.now() + 2 * 24 * 3600 * 1000 + 5 * 3600 * 1000 + 30 * 60 * 1000)
  )
  
  // Initialize timeLeft with the correct calculation
  const [timeLeft, setTimeLeft] = useState(() => {
    const targetDate = date || eventDate
    return Math.max(0, Math.floor((+targetDate - Date.now()) / 1000))
  })
  const shouldReduceMotion = useReducedMotion()
  const shouldAnimate = enableAnimations && !shouldReduceMotion

  useEffect(() => {
    const targetDate = date || eventDate
    
    const update = () => {
      const remaining = Math.max(0, Math.floor((+targetDate - Date.now()) / 1000))
      setTimeLeft(remaining)
    }
    
    // Update immediately
    update()
    
    // Then update every second
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [date, eventDate])

  const getTimeUnits = (seconds: number) => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return { days, hours, minutes, seconds: secs }
  }

  const { days, hours, minutes, seconds } = getTimeUnits(timeLeft)

  const containerVariants = {
    hidden: {
      opacity: 0,
      y: 40,
      scale: 0.95,
      filter: "blur(8px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 30,
        mass: 0.8,
        staggerChildren: 0.08,
        delayChildren: 0.1,
      }
    },
    rest: { 
      scale: 1,
      y: 0,
      filter: "blur(0px)",
    },
    hover: shouldAnimate ? { 
      scale: 1.03, 
      y: -6,
      filter: "blur(0px)",
      transition: { 
        type: "spring" as const, 
        stiffness: 300, 
        damping: 30,
        mass: 0.8,
      }
    } : {},
  }

  const numberVariants = {
    initial: { scale: 1, opacity: 1 },
    pulse: shouldAnimate ? {
      scale: [1, 1.15, 1],
      opacity: [1, 0.7, 1],
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: "easeInOut" as const
      }
    } : {},
  }

  const childVariants = {
    hidden: {
      opacity: 0,
      y: 20,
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
        damping: 28,
        mass: 0.6,
      },
    },
  }

  const buttonVariants_motion = {
    hidden: {
      opacity: 0,
      y: 15,
      scale: 0.9,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 25,
        mass: 0.7,
      },
    },
    rest: { scale: 1, y: 0 },
    hover: shouldAnimate ? { 
      scale: 1.05, 
      y: -2,
      transition: { 
        type: "spring" as const, 
        stiffness: 400, 
        damping: 25 
      }
    } : {},
    tap: shouldAnimate ? { scale: 0.95 } : {},
  }

  return (
    <BjorkCard
      data-slot="event-countdown-card"
      variant="elevated"
      padding="none"
      initial={false}
      animate="visible"
      whileHover="hover"
      variants={containerVariants}
      className={cn(
        "group relative w-80 cursor-pointer overflow-hidden rounded-[12px]",
        "border border-[color:var(--bjork-border-muted)] bg-[var(--surface-3)] text-[var(--foreground)] dark:bg-[var(--card)] dark:text-[var(--foreground)]",
        className
      )}
    >
      {/* Image Container */}
      <motion.div 
        className="relative overflow-hidden"
        variants={shouldAnimate ? childVariants : {}}
      >
        <motion.img 
          src={image} 
          alt={title} 
          className="h-48 w-full object-cover"
          initial={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          transition={{ type: "spring" as const, stiffness: 300, damping: 30 }}
        />
        <div className="absolute inset-0 bg-[var(--background)]/58" />
        
        {/* Urgency Badge */}
        {timeLeft > 0 && timeLeft < 86400 && ( // Less than 24 hours
          <BjorkBadge
            variant="outline"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute right-4 top-4 border-[var(--primary)]/28 bg-[var(--primary)]/14 text-[var(--primary)]"
          >
            Starts Soon!
          </BjorkBadge>
        )}
      </motion.div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Title & Meta */}
        <motion.div 
          className="space-y-2"
          variants={shouldAnimate ? childVariants : {}}
        >
          <motion.h3 
            className="text-xl font-semibold leading-tight tracking-[-0.03em] text-[var(--foreground)] dark:text-[var(--foreground)]"
            initial={{ opacity: 0.9 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {title}
          </motion.h3>
          
          <div className="flex items-center gap-4 text-sm text-[var(--foreground)]/60 dark:text-[var(--foreground)]/42">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{(date || eventDate).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{attendees} attending</span>
            </div>
          </div>
        </motion.div>

        {/* Countdown Display */}
        {timeLeft > 0 ? (
          <motion.div 
            className="space-y-3"
            variants={shouldAnimate ? childVariants : {}}
          >
            <div className="flex items-center gap-1 text-sm font-medium text-[var(--foreground)]/60 dark:text-[var(--foreground)]/46">
              <Clock className="w-4 h-4" />
              <span>Event starts in:</span>
            </div>
            
            <div className="grid grid-cols-4 gap-3">
              {[
                { value: days, label: "Days" },
                { value: hours, label: "Hours" },
                { value: minutes, label: "Min" },
                { value: seconds, label: "Sec" },
              ].map((unit, index) => (
                <motion.div
                  key={unit.label}
                  variants={index === 3 ? numberVariants : {}} // Only seconds pulse
                  initial="initial"
                  animate={index === 3 ? "pulse" : "initial"}
                  className="rounded-xl border border-[var(--input)] bg-[var(--surface-3)] p-3 text-center dark:border-[var(--border)] dark:bg-[var(--background)]"
                >
                  <div className="text-lg font-semibold tabular-nums text-[var(--primary)] dark:text-[var(--primary)]">
                    {unit.value.toString().padStart(2, "0")}
                  </div>
                  <div className="text-xs font-medium text-[var(--foreground)]/60 dark:text-[var(--foreground)]/36">
                    {unit.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            variants={shouldAnimate ? childVariants : {}}
            className="text-center py-4"
          >
            <div className="text-lg font-semibold text-[var(--primary)] dark:text-[var(--primary)]">Event Started!</div>
            <div className="text-sm text-[var(--foreground)]/60 dark:text-[var(--foreground)]/42">Join now to participate</div>
          </motion.div>
        )}

        {/* Action Button */}
        <BjorkButton
          variant="accent"
          onClick={onJoin}
          variants={buttonVariants_motion}
          initial={shouldAnimate ? "hidden" : "visible"}
          animate="visible"
          whileHover="hover"
          whileTap="tap"
          className="h-11 w-full"
        >
          {timeLeft > 0 ? "Reserve Your Spot" : "Join Event"}
        </BjorkButton>
      </div>
    </BjorkCard>
  )
}
