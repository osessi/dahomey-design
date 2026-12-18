/**
 * Item with Image, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "../../primitives/item";

const tracks = [
  {
    id: "midnight-drive",
    title: "Midnight Drive",
    artist: "Neon Harbor",
    duration: "3:42",
    cover: "/demo-media/render-cup.webp",
  },
  {
    id: "paper-skies",
    title: "Paper Skies",
    artist: "Lumen & Vale",
    duration: "4:05",
    cover: "/demo-media/render-kora.webp",
  },
  {
    id: "slow-tide",
    title: "Slow Tide",
    artist: "Marlow Coast",
    duration: "2:58",
    cover: "/demo-media/render-envelope.webp",
  },
];

export default function ItemWithImageDemo() {
  return (
    <ItemGroup className="w-full max-w-md gap-0">
      {tracks.map((track) => (
        <Item key={track.id} render={<a href={`#${track.id}`} />}>
          <ItemMedia variant="image">
            <img alt={`${track.title} cover`} src={track.cover} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{track.title}</ItemTitle>
            <ItemDescription>{track.artist}</ItemDescription>
          </ItemContent>
          <ItemContent className="text-muted-foreground tabular-nums">
            {track.duration}
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
}
