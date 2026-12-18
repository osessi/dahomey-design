'use client'

/**
 * Delete Button, from AI Canvas (https://aicanvas.me).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, type Transition } from "motion/react"
import { Undo2 as Undo } from "lucide-react";
import { Check } from "lucide-react";

type DeletionState = 'default' | 'counting' | 'deleted'

const pillTransition: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
  mass: 0.7,
}

export default function DeleteButton() {
  const [deletionState, setDeletionState] = useState<DeletionState>('default')
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    if (deletionState !== 'counting') return

    const intervalId = window.setInterval(() => {
      setCountdown((current) => {
        if (current <= 1) {
          setDeletionState('deleted')
          return 0
        }

        return current - 1
      })
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [deletionState])

  useEffect(() => {
    if (deletionState !== 'deleted') return

    const resetId = window.setTimeout(() => {
      setCountdown(5)
      setDeletionState('default')
    }, 2800)

    return () => window.clearTimeout(resetId)
  }, [deletionState])

  const beginDeletion = () => {
    setCountdown(5)
    setDeletionState('counting')
  }

  const undoDeletion = () => {
    setDeletionState('default')
    setCountdown(5)
  }

  return (
    <div className='flex h-full w-full items-center justify-center bg-surface-2'>
      <motion.div
        layout
        transition={pillTransition}
        className='mx-4 flex max-w-[calc(100vw-2rem)] items-center justify-center overflow-hidden rounded-full'
      >
        <AnimatePresence initial={false} mode='popLayout'>
          {deletionState === 'default' && (
            <motion.button
              key='default'
              layout
              type='button'
              onClick={beginDeletion}
              whileHover={{ scale: 1.025 }}
              whileTap={{ scale: 0.96 }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={pillTransition}
              className='rounded-full bg-destructive px-6 py-3 text-sm font-semibold tracking-[0.01em] text-white  outline-none hover:bg-destructive focus-visible:ring-4 focus-visible:ring-destructive/32 '
              aria-label='Delete account'
            >
              Delete Account
            </motion.button>
          )}

          {deletionState === 'counting' && (
            <motion.div
              key='counting'
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={pillTransition}
              className='flex items-center gap-3 rounded-full border border-destructive/25 bg-destructive/15 p-1.5 pr-2 text-destructive  '
              role='status'
              aria-live='polite'
              aria-label={`Account deletion will be final in ${countdown} seconds`}
            >
              <motion.button
                type='button'
                onClick={undoDeletion}
                whileHover={{ scale: 1.08, rotate: -5 }}
                whileTap={{ scale: 0.9 }}
                transition={pillTransition}
                className='grid size-10 shrink-0 place-items-center rounded-full bg-destructive text-white shadow-[0_1px_2px_0_rgb(0_0_0_/_0.05),inset_0_2px_0_rgba(255,255,255,0.3)] outline-none focus-visible:ring-4 focus-visible:ring-destructive/32 dark:shadow-[0_1px_2px_0_rgb(0_0_0_/_0.05),inset_0_2px_0_rgba(255,255,255,0.18)]'
                aria-label='Undo account deletion'
              >
                <Undo size='1.1em' aria-hidden='true' />
              </motion.button>

              <span className='whitespace-nowrap px-0.5 text-sm font-semibold'>
                Cancel Deletion
              </span>

              <motion.span
                layout
                className='grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-destructive text-sm font-bold tabular-nums text-white shadow-[0_1px_2px_0_rgb(0_0_0_/_0.05),inset_0_2px_0_rgba(255,255,255,0.3)] dark:shadow-[0_1px_2px_0_rgb(0_0_0_/_0.05),inset_0_2px_0_rgba(255,255,255,0.18)]'
                aria-hidden='true'
              >
                <AnimatePresence initial={false} mode='popLayout'>
                  <motion.span
                    key={countdown}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {countdown}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            </motion.div>
          )}

          {deletionState === 'deleted' && (
            <motion.div
              key='deleted'
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={pillTransition}
              className='flex items-center gap-2 rounded-full border border-stone-300 bg-stone-200 px-5 py-3 text-sm font-semibold text-stone-600 shadow-[0_1px_2px_0_rgb(0_0_0_/_0.05),inset_0_2px_0_rgba(255,255,255,0.65)] dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:shadow-[0_1px_2px_0_rgb(0_0_0_/_0.05),inset_0_2px_0_rgba(255,255,255,0.15)]'
              role='status'
              aria-live='polite'
            >
              <span className='grid size-5 place-items-center rounded-full bg-stone-500 text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.3)] dark:bg-stone-600 dark:shadow-[inset_0_2px_0_rgba(255,255,255,0.15)]'>
                <Check size='0.9em' aria-hidden='true' />
              </span>
              Account Deleted
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
