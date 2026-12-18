"use client";

/**
 * Animated card options, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { motion, AnimatePresence, useReducedMotion, type Variants } from "motion/react";
import { ReactNode, useState } from "react";
import { BjorkCard } from "../primitives/card";
import { cn } from "@/lib/utils";

export interface CardOption {
  id: string;
  icon: ReactNode;
  name: string;
}

interface AnimatedCardOptionsProps {
  options: CardOption[];
  columns?: number;
  onSelect?: (option: CardOption) => void;
}

export function AnimatedCardOptions({ 
  options, 
  columns = 4, 
  onSelect 
}: AnimatedCardOptionsProps) {
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [fadingCards, setFadingCards] = useState<Set<string>>(new Set());
  const reduce = useReducedMotion();

  const cardVariants: Variants = {
    initial: {
      opacity: 0,
      scale: reduce ? 1 : 0.8,
      y: reduce ? 0 : 20,
    },
    animate: (index: number) => ({
      opacity: 1,
      scale: reduce ? 1 : [0.8, 1.01, 1], // Overshoot then settle
      y: 0,
      transition: {
        duration: 0.5,
        delay: index * 0.05, // Staggered delay of 50ms per card
        type: "spring" as const,
        stiffness: 500,
        damping: 25,
        scale: {
          type: "tween" as const, // Use tween for keyframes support
          duration: 0.5,
          ease: [0.175, 0.885, 0.32, 1.275] as const, // Custom easing for overshoot
        },
      },
    }),
    exit: {
      opacity: 0,
      scale: 0.8,
      transition: {
        duration: 0.2,
      },
    },
  };

  const hoverVariants: Variants = {
    hover: {
      scale: 1.05,
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 10,
      },
    },
  };

  const handleCardClick = (option: CardOption) => {
    if (selectedCard) return;
    
    setSelectedCard(option.id);
    
    // Create random delays for other cards to fade out
    const otherCards = options.filter(opt => opt.id !== option.id);
    
    otherCards.forEach((card) => {
      setTimeout(() => {
        setFadingCards(prev => new Set([...prev, card.id]));
      }, Math.random() * 300); // Random delay up to 300ms
    });
    
    onSelect?.(option);
  };

  const shouldShowCard = (cardId: string) => {
    if (!selectedCard) return true;
    if (selectedCard === cardId) return true;
    return !fadingCards.has(cardId);
  };

  return (
    <div
      className="relative mx-auto grid max-w-4xl gap-3"
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      }}
    >
      {options.map((option, index) => (
        <div key={option.id} className="relative">
          {/* Always maintain grid cell structure */}
          <AnimatePresence mode="wait">
            {shouldShowCard(option.id) ? (
              <motion.div
                key={`card-${option.id}`}
                className={`relative group cursor-pointer ${selectedCard === option.id ? 'z-10' : ''}`}
                variants={cardVariants}
                initial={false}
                animate="animate"
                exit="exit"
                custom={index}
                whileHover={selectedCard ? {} : "hover"}
                onClick={() => handleCardClick(option)}
              >
                <motion.div variants={hoverVariants}>
                  <BjorkCard
                    variant="interactive"
                    padding="none"
                    className={cn(
                      "h-24 w-full rounded-[12px]",
                      "border-[color:var(--bjork-border-muted)] bg-[var(--surface-3)] text-[var(--foreground)] hover:border-[var(--border)] hover:bg-[var(--surface-3)]",
                      "dark:border-[var(--border)] dark:bg-[var(--card)] dark:text-[var(--foreground)] dark:hover:border-[var(--border)] dark:hover:bg-[var(--surface-2)]",
                      selectedCard === option.id && "border-[var(--primary)]/40 bg-[var(--primary)]/10 dark:border-[var(--primary)]/34 dark:bg-[var(--primary)]/10"
                    )}
                  >
                    <div className="flex h-full items-center space-x-3 px-4">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--input)] bg-[var(--surface-3)] text-[var(--primary)] transition-opacity duration-200 group-hover:text-[var(--primary)] dark:border-[var(--border)] dark:bg-[var(--background)] dark:text-[var(--primary)] [&_svg]:size-5">
                        {option.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-pretty text-xs font-medium leading-snug text-[var(--foreground)]/78 transition-colors duration-200 group-hover:text-[var(--foreground)] dark:text-[var(--foreground)]/72 dark:group-hover:text-[var(--foreground)]">
                          {option.name}
                        </h3>
                      </div>
                    </div>
                  </BjorkCard>
                </motion.div>
              </motion.div>
            ) : (
              <div key={`placeholder-${option.id}`} className="h-24 w-full" />
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
