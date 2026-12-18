/**
 * Fonctionnement en trois étapes, from uiception (https://uiception.com).
 * Copyright (c) 2026 Jeffery Pippitt. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export type Step = {
  id: string
  number: string
  title: string
  description: string
}

export const steps: Step[] = [
  {
    id: "browse",
    number: "01",
    title: "Browse",
    description:
      "Explore a growing library of UI blocks built with React and Tailwind CSS. Find the right one and you are halfway there.",
  },
  {
    id: "copy",
    number: "02",
    title: "Copy",
    description:
      "Paste the code straight into your project. No installs, no wrappers and no lock in. Just clean components that you fully own.",
  },
  {
    id: "ship",
    number: "03",
    title: "Ship",
    description:
      "Every block is styled, responsive and ready to go. Take your idea straight to production without writing a single line of boilerplate.",
  },
]
