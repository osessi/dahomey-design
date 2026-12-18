"use client"

/**
 * Soulignement qui devient fond, from Fancy Components (https://www.fancycomponents.dev).
 * Copyright (c) 2024 Daniel Petho. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { motion } from "motion/react"

import UnderlineToBackground from "../../text/underline-to-background"

export default function UnderlineToBackgroundDemo() {
  const fadeInVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.5, staggerChildren: 0.1 },
    },
  }

  const wordVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  }

  const words = "Des nouveautés chaque semaine, droit dans votre boîte —".split(" ")

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-background">
      <motion.h2
        className="text-primary text-xl p-12 md:p-24"
        initial="hidden"
        animate="visible"
        variants={fadeInVariants}
      >
        {words.map((word, index) => (
          <motion.span
            key={index}
            variants={wordVariants}
            className="inline-block mr-1"
          >
            {word}
          </motion.span>
        ))}
        <motion.span variants={wordVariants} className="inline-block">
          <UnderlineToBackground
            targetTextColor="var(--primary-foreground)"
            className="cursor-pointer"
          >
            abonnez-vous
          </UnderlineToBackground>
        </motion.span>
      </motion.h2>
    </div>
  )
}
