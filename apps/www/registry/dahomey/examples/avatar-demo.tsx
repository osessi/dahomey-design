import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/registry/dahomey/ui/avatar";

export default function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <div className="flex items-center gap-3">
        <Avatar size="sm">
          <AvatarFallback>AF</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src="https://github.com/osessi.png" alt="Sêssi" />
          <AvatarFallback>SK</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>KO</AvatarFallback>
          <AvatarBadge role="img" aria-label="En ligne" />
        </Avatar>
      </div>

      <AvatarGroup aria-label="Mainteneurs">
        <Avatar>
          <AvatarFallback>AM</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>YA</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>FI</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+4</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
