import { OrbStillCapture } from "./capture";

/** Renders one live orb and keeps its first frame as WebP: the source of public/orb/stills. */
export default function OrbStillPage() {
  return <OrbStillCapture />;
}
