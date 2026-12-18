"use client";

/**
 * Cursor Follow demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import CursorFollow from "@/registry/dahomey/smoothui/cursor-follow";
import { getImageKitUrl } from "@/registry/dahomey/smoothui/lib/smoothui-data";
import { castPeople } from "@/registry/dahomey/smoothui/lib/smoothui-data/cast";
import Image from "next/image";

const images = [
  {
    id: 1,
    label: castPeople[0].alt,
    src: getImageKitUrl(`${castPeople[0].src}`, {
      format: "auto",
      quality: 80,
      width: 384,
    }),
  },
  {
    id: 2,
    label: castPeople[3].alt,
    src: getImageKitUrl(`${castPeople[3].src}`, {
      format: "auto",
      quality: 80,
      width: 384,
    }),
  },
];

const CursorFollowDemo = () => (
  <CursorFollow>
    <div className="flex flex-row items-center justify-center gap-8 py-8">
      {images.map((img) => (
        <div className="flex flex-col items-center" key={img.id}>
          <Image
            alt={img.label}
            className="aspect-[9/16] w-48 rounded-xl border-background object-cover transition-transform duration-200 hover:scale-105"
            data-cursor-text={img.label}
            height={341}
            priority
            src={img.src}
            style={{ cursor: "none" }}
            width={192}
          />
        </div>
      ))}
    </div>
  </CursorFollow>
);

export default CursorFollowDemo;
