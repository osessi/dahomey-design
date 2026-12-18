import { AvatarUpload } from "@/registry/dahomey/uibrik/avatar-upload/avatar-upload";

const accept = "image/png,image/jpeg,image/webp,image/gif,image/avif";

// The page's usage example; the upload resolves at once (no server in a preview).
export default function Preview() {
  return (
    <AvatarUpload
      size={104}
      shape="circle"
      blur={10}
      maxSizeMb={5}
      removable
      showStatus
      defaultValue={null}
      name="Aïcha Bello"
      accept={accept}
      disabled={false}
      onUpload={async () => {}}
    />
  );
}
