"use client";

/**
 * Release Calendar demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReleaseCalendar, type Release } from "@/registry/dahomey/mangacn/signature/release-calendar"
import { Art, type ArtName } from "./mapless"

// Covers: crops of "Mapless", the showcase's series (AI-generated pictures, see public/art/CREDITS.md).
const pic = (name: ArtName) => <Art name={name} alt="" shown="(min-width: 40rem) 24rem, 100vw" className="size-full object-cover" />

const Sun = () => pic("lighthouse-night")

const Bars = () => pic("bridge-far")


// A fixed week, today = Wednesday (2). Invented series only.
const TODAY = 2 as const


const RELEASES: Release[] = [
  { id: "a1", day: 0, title: "Mapless", chapter: "Ch. 18 · Low Clouds", time: "06:00", status: "new", href: "#", cover: <Sun /> },
  { id: "a2", day: 0, title: "Salt Choir", chapter: "Ch. 31 · The Hymn", time: "12:00", href: "#" },
  { id: "b1", day: 1, title: "Paper Comet", chapter: "Ch. 18 · Hiatus Notes", time: "18:00", status: "break", href: "#" },
  { id: "b2", day: 1, title: "Kuro's notebook", chapter: "Ch. 14 · Cold Ink", time: "07:00", href: "#", cover: <Bars /> },
  { id: "c1", day: 2, title: "Mapless: Side stories", chapter: "Ch. 12 · Echo", time: "06:00", href: "#", cover: <Bars /> },
  { id: "c2", day: 2, title: "Mapless", chapter: "Ch. 19 · Handoff", time: "19:00", status: "new", href: "#", cover: <Sun /> },
  // Thursday: no release (the empty day).
  { id: "e1", day: 4, title: "Ninth Gate", chapter: "Ch. 5 · Stairs", time: "06:00", href: "#" },
  { id: "e2", day: 4, title: "Mapless Sketchbook", chapter: "Part 9 · Seed", time: "09:00", href: "#", cover: <Sun /> },
  { id: "e3", day: 4, title: "Salt Choir", chapter: "Ch. 32 · Refrain", time: "12:00", href: "#" },
  { id: "e4", day: 4, title: "Mapless", chapter: "Ch. 20 · Lock", time: "21:00", href: "#", cover: <Bars /> },
  { id: "f1", day: 5, title: "Lantern Row", chapter: "Ch. 13 · Ember", time: "08:00", href: "#" },
  { id: "g1", day: 6, title: "Kuro's notebook", chapter: "Ch. 15 · Warm", time: "07:00", href: "#", cover: <Sun /> },
]


function Preview() {
  return (
    <div className="w-[40rem] max-w-full">
      <ReleaseCalendar releases={RELEASES} today={TODAY} />
    </div>
  )
}


export default Preview
