"use client"

/**
 * Texte qui roule au défilement, from Fancy Components (https://www.fancycomponents.dev).
 * Copyright (c) 2024 Daniel Petho. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef } from "react"

import ScrollAndSwapText from "../../text/scroll-and-swap-text"

// Generate an array of imaginary names
const names = [
  "Aïcha Bello",
  "Koffi Mensah",
  "Mariam Ouédraogo",
  "Josué Wabi",
  "Pélagie Rabo",
  "Fifamè Hounsou",
  "Sènan Adjovi",
  "Rachida Sanni",
  "Gildas Ahouandjinou",
  "Nadège Dossou",
  "Romuald Kpadonou",
  "Edwige Tossou",
  "Fiacre Agbo",
  "Clarisse Zinsou",
  "Ulrich Houngbédji",
  "Bénédicte Akpovi",
  "Yannick Gbaguidi",
  "Sika Ahyi",
  "Armel Fagla",
  "Ornella Dégbé",
  "Prudence Ahossi",
  "Landry Sossa",
  "Mireille Kiki",
  "Hermann Djossou",
  "Carine Amoussou",
  "Florent Hounkpè",
  "Estelle Agossou",
  "Serge Vodounon",
  "Rosine Avocè",
  "Didier Kossi",
  "Brice Lokossou",
  "Inès Badou",
  "Thierry Agonglo",
  "Noëlie Fanou",
  "Wilfried Hountondji",
  "Ida Sagbo",
  "Cyrille Zannou",
  "Larissa Gnonlonfoun",
  "Prosper Adanlin",
  "Viviane Dovonou"
]

export default function Preview() {
  const containerRef = useRef<HTMLDivElement>(null)


  return (
    <div
      className="w-full h-full rounded-lg items-center justify-start font-sans p-4 overflow-auto overscroll-auto bg-primary text-primary-foreground relative"
      ref={containerRef}
      tabIndex={0}
      aria-label="Liste de noms qui défile"
    >
      <div className="min-h-[200vh] flex justify-center items-start pt-96 uppercase relative">
        <p className="absolute top-4 left-4 font-bold text-xl">
          DÉFILEZ LENTEMENT
        </p>
        <div className="flex md:text-4xl sm:text-2xl text-3xl lg:text-4xl xl:text-5xl justify-center items-center flex-col leading-none -space-y-0">
          {names.map((name, index) => (
            <ScrollAndSwapText
              key={index}
              offset={[`0 0.2`, `0 0.8`]}
              className="font-bold leading-tighter"
              containerRef={containerRef}
            >
              {name}
            </ScrollAndSwapText>
          ))}
        </div>
      </div>
    </div>
  )
}
