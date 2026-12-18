import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Dahomey Design : des composants React compatibles shadcn, à la signature béninoise";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social card: the Ifa icon and the wordmark on the dark brand background. */
export default async function OpengraphImage() {
  const mark = await readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "lib/site/og-mark.png"));
  const src = `data:image/png;base64,${mark.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: "0 80px",
          background: "#0d0e0b",
          color: "#f5f6f0",
        }}
      >
        <img src={src} width={280} height={280} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 84, fontWeight: 600, letterSpacing: -3, lineHeight: 1 }}>Dahomey Design</span>
          <span style={{ marginTop: 32, fontSize: 32, lineHeight: 1.35, color: "#9da095", maxWidth: 700 }}>
            Des composants React et Tailwind v4, compatibles shadcn, à la signature béninoise.
          </span>
        </div>
      </div>
    ),
    size,
  );
}
