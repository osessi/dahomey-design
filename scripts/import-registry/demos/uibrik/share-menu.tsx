import { ShareMenu } from "@/registry/dahomey/uibrik/share-menu/share-menu";

// The page's usage example (its options are the component's defaults: copy link, download, print).
export default function Preview() {
  return <ShareMenu label="Share" duration={0.5} bounce={0} blur={4} />;
}
