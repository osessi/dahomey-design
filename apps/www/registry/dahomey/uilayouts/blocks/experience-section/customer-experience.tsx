'use client'

/**
 * customer-experience, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */


import { motion, useSpring } from 'motion/react'
import React, { useState, MouseEvent, useRef } from 'react'

interface ImageItem {
  img: string
  label: string
  title: string
  description: string
}
const list: ImageItem[] = [
  {
    img: '/demo-media/render-stool.webp',
    label: 'Urban Landscapes',
    title: 'City Photography',
    description:
      'A visual exploration of modern architectural wonders, iconic city skylines, and the rhythm of urban life captured through bold compositions.',
  },
  {
    img: '/demo-media/render-padlock.webp',
    label: 'Nature Portraits',
    title: 'Outdoor Photography',
    description:
      'Intimate moments of wildlife in their natural habitat, showcasing raw beauty, movement, and the quiet balance of the outdoors.',
  },
  {
    img: '/demo-media/render-jar.webp',
    label: 'Abstract Art',
    title: 'Creative Photography',
    description:
      'Contemporary artistic expressions that blend color, texture, and form to create visually striking and thought-provoking compositions.',
  },
  {
    img: '/demo-media/render-laptop.webp',
    label: 'Fashion Editorial',
    title: 'Style Photography',
    description:
      'High-fashion editorials highlighting runway trends, expressive styling, and editorial storytelling through bold visuals.',
  },

  {
    img: '/demo-media/render-hut.webp',
    label: 'Minimal Spaces',
    title: 'Interior Photography',
    description:
      'Calm and intentional interior scenes that focus on light, texture, and spatial balance, capturing the beauty of simplicity.',
  },
  {
    img: '/demo-media/render-calabash.webp',
    label: 'Portrait Studies',
    title: 'Human Expression',
    description:
      'Expressive portraits that highlight emotion, personality, and subtle storytelling through light, framing, and composition.',
  },
  {
    img: '/demo-media/render-bot-android.webp',
    label: 'Motion & Speed',
    title: 'Action Photography',
    description:
      'Dynamic captures of movement and energy, freezing fast-paced moments while preserving a strong sense of momentum.',
  },
  {
    img: '/demo-media/render-trophy.webp',
    label: 'Aerial Perspectives',
    title: 'Drone Photography',
    description:
      'Unique top-down viewpoints revealing patterns, scale, and geometry that are often hidden from ground level.',
  },
]

export function CustomerExperience() {
  const [img, setImg] = useState<{ src: string; alt: string; opacity: number }>(
    {
      src: '',
      alt: '',
      opacity: 0,
    }
  )

  const imageRef = useRef<HTMLImageElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const spring = {
    stiffness: 150,
    damping: 15,
    mass: 0.1,
  }

  const imagePos = {
    x: useSpring(0, spring),
    y: useSpring(0, spring),
  }

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current || !containerRef.current) return

    const containerRect = containerRef.current.getBoundingClientRect()
    const { clientX, clientY } = e
    const relativeX = clientX - containerRect.left
    const relativeY = clientY - containerRect.top

    imagePos.x.set(relativeX - imageRef.current.offsetWidth / 2)
    imagePos.y.set(relativeY - imageRef.current.offsetHeight / 2)
  }

  const handleImageInteraction = (item: ImageItem, opacity: number) => {
    setImg({ src: item.img, alt: item.label, opacity })
  }

  return (
    <section className="bg-primary/25 font-manrope overflow-x-hidden">
      <div
        ref={containerRef}
        onMouseMove={handleMove}
        className="relative max-w-6xl mx-auto border-x border-primary"
      >
        <h1 className="lg:text-9xl sm:text-8xl px-5 text-7xl border-b border-primary font-bold py-10 text-primary font-spaceGrotesk">
          EXPERIENCE
        </h1>
        {list.map((item) => (
          <div
            key={item.label}
            onMouseEnter={() => handleImageInteraction(item, 1)}
            onMouseMove={() => handleImageInteraction(item, 1)}
            onMouseLeave={() => handleImageInteraction(item, 0)}
            className="w-full py-5 px-5 cursor-pointer relative text-center md:flex justify-between items-center text-primary border-b border-primary last:border-none"
          >
            <div className="flex gap-2 items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="w-14 h-14 text-primary"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M9 17.3497C9 17.3497 15.9383 17.8924 16.9154 16.9154C17.8924 15.9383 17.3496 9 17.3496 9M16.5 16.5L6.5 6.5" />
              </svg>
              <div className="flex flex-col items-start">
                <h2 className="lg:text-4xl text-xl font-bold">{item.label}</h2>
                <span>{item?.title}</span>
              </div>
            </div>
            <p className="xl:max-w-xl md:max-w-96 ml-auto text-right md:pt-0 pt-5">
              {item.description}{' '}
            </p>
          </div>
        ))}

        <motion.img
          ref={imageRef}
          src={img.src}
          alt={img.alt}
          className="w-[300px] h-[220px] rounded-lg object-cover absolute top-0 left-0 transition-opacity duration-200 ease-in-out pointer-events-none"
          style={{
            x: imagePos.x,
            y: imagePos.y,
            opacity: img.opacity,
          }}
        />
      </div>
    </section>
  )
}
