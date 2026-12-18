'use client'

/**
 * Emoji Burst, from AI Canvas (https://aicanvas.me).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from "motion/react"


const SETS = [
  {
    label: 'Party!',
    emojis: ['🎉', '🎊', '🥳', '🎈', '🎁', '✨', '🌟', '🪅'],
    bg: '#8B5CF6',
    shadow: 'rgba(139,92,246,0.5)',
  },
  {
    label: 'Boom!',
    emojis: ['🔥', '💥', '⚡', '🌪️', '💫', '⭐', '🌈', '☄️'],
    bg: '#F97316',
    shadow: 'rgba(249,115,22,0.5)',
  },
  {
    label: 'Yum!',
    emojis: ['🍕', '🍔', '🌮', '🍣', '🍩', '🧁', '🍦', '🍇'],
    bg: '#22C55E',
    shadow: 'rgba(34,197,94,0.5)',
  },
  {
    label: 'Cute!',
    emojis: ['🐱', '🐶', '🐼', '🦊', '🦄', '🐸', '🐧', '🐨'],
    bg: '#06B6D4',
    shadow: 'rgba(6,182,212,0.5)',
  },
  {
    label: 'Love!',
    emojis: ['❤️', '💜', '💙', '💚', '💛', '🧡', '💖', '💝'],
    bg: '#EC4899',
    shadow: 'rgba(236,72,153,0.5)',
  },
] as const

const PARTICLE_COUNT = 18


interface Particle {
  id: number
  emoji: string
  angle: number
  distance: number
  rotation: number
  size: number
  duration: number
}

let uid = 0


function EmojiParticle({ p }: { p: Particle }) {
  const tx = Math.cos(p.angle) * p.distance
  const ty = Math.sin(p.angle) * p.distance
  const lift = 18 + Math.abs(Math.cos(p.angle)) * 22

  return (
    <motion.span
      className="pointer-events-none absolute select-none"
      style={{
        left: '50%',
        top: '50%',
        fontSize: `${p.size}rem`,
        lineHeight: 1,
        transformOrigin: 'center center',
        translateX: '-50%',
        translateY: '-50%',
      }}
      initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
      animate={{
        x: [0, tx * 0.5, tx],
        y: [0, ty * 0.5 - lift, ty],
        scale: [0, 1.25, 0.55],
        opacity: [1, 1, 0],
        rotate: [0, p.rotation * 0.5, p.rotation],
      }}
      transition={{
        duration: p.duration,
        ease: [[0.08, 0.82, 0.17, 1], 'linear'] as never,
        times: [0, 0.2, 1],
      }}
    >
      {p.emoji}
    </motion.span>
  )
}


export default function EmojiBurst() {
  const [particles, setParticles] = useState<Particle[]>([])
  const [setIdx, setSetIdx]       = useState(0)
  const [isPopping, setIsPopping] = useState(false)

  const currentSet = SETS[setIdx % SETS.length]

  const explode = useCallback(() => {
    if (isPopping) return
    setIsPopping(true)

    const { emojis } = SETS[setIdx % SETS.length]

    const burst: Particle[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const baseAngle = (i / PARTICLE_COUNT) * Math.PI * 2
      const jitter    = (Math.random() - 0.5) * ((Math.PI * 2) / PARTICLE_COUNT) * 0.8
      return {
        id:       uid++,
        emoji:    emojis[Math.floor(Math.random() * emojis.length)],
        angle:    baseAngle + jitter,
        distance: 85 + Math.random() * 95,
        rotation: (Math.random() - 0.5) * 640,
        size:     1.4 + Math.random() * 0.9,
        duration: 0.55 + Math.random() * 0.25,
      }
    })

    setParticles(burst)
    setSetIdx(prev => prev + 1)

    // Particles live up to 0.8 s: keep this clear-out longer than their duration.
    setTimeout(() => {
      setParticles([])
      setIsPopping(false)
    }, 850)
  }, [setIdx, isPopping])

  return (
    <div className="flex h-full w-full items-center justify-center bg-surface-2">
      <div className="relative flex items-center justify-center">

        <AnimatePresence>
          {particles.map(p => (
            <EmojiParticle key={p.id} p={p} />
          ))}
        </AnimatePresence>

        <motion.button
          onClick={explode}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.88 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="relative z-10 cursor-pointer rounded-full px-14 py-4 text-xl font-bold text-white select-none"
          style={{
            background:  currentSet.bg,
            boxShadow:   '0 2px 8px rgba(0,0,0,0.3)',
            letterSpacing: '-0.01em',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={setIdx}
              className="block"
              initial={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0,  filter: 'blur(0px)' }}
              exit={{    opacity: 0, y:  8,  filter: 'blur(4px)' }}
              transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
            >
              {currentSet.label}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  )
}
