// The lens over its own scene (grid, shapes and fine text, as on the source's page), with a title.
import { LensCursor } from "@/registry/dahomey/furin/lens-cursor/LensCursor";

export default function Preview() {
  return (
    <div className="h-72 w-full max-w-md overflow-hidden rounded-xl">
      <LensCursor scene>Passez la loupe</LensCursor>
    </div>
  );
}
