"use client";

/**
 * Ranking List demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RankingList, type RankingEntry } from "@/registry/dahomey/mangacn/signature/ranking-list"
import { artSrc, type ArtName } from "./mapless"

// The chapters of "Mapless", the showcase's series, with crops of its pictures (AI-generated, see public/art/CREDITS.md).
const pic = (name: ArtName) => <img src={artSrc(name, 80)} alt="" className="size-full object-cover" />

const COVERS = [pic("spear-clash"), pic("lighthouse-night"), pic("suzu-shock"), pic("kuro-sleeping"), pic("map"), pic("eraser-panel"), pic("bridge-far"), pic("suzu-profile"), pic("ink-drop"), pic("suzu-drawing")]


const WEEK: RankingEntry[] = [
  { id: "ch-4", title: "The spear falls", subtitle: "Ch. 4", change: 0, score: "1.2M", cover: COVERS[0] },
  { id: "ch-5", title: "The lighthouse", subtitle: "Ch. 5", change: 3, score: "1.1M", cover: COVERS[1] },
  { id: "ch-3", title: "Kuro, back!", subtitle: "Ch. 3", change: -1, score: "980K", cover: COVERS[2] },
  { id: "ch-6", title: "Kuro sleeps", subtitle: "Ch. 6", change: "new", score: "940K", cover: COVERS[3] },
  { id: "ch-7", title: "A new map", subtitle: "Ch. 7", change: 2, score: "911K", cover: COVERS[4] },
  { id: "ch-2", title: "The Eraser", subtitle: "Ch. 2", change: -2, score: "870K", cover: COVERS[5] },
  { id: "ch-1", title: "The ink bridge", subtitle: "Ch. 1", change: 0, score: "802K", cover: COVERS[6] },
  { id: "ch-8", title: "Still out there", subtitle: "Ch. 8", change: 5, score: "777K", cover: COVERS[7] },
  { id: "ch-9", title: "One drop", subtitle: "Ch. 9", change: -4, score: "640K", cover: COVERS[8] },
  { id: "ch-10", title: "Fireside", subtitle: "Ch. 10", change: "new", score: "512K", cover: COVERS[9] },
]


function Preview() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <RankingList entries={WEEK.map((e) => ({ ...e, href: "#" }))} />
    </div>
  )
}


export default Preview
