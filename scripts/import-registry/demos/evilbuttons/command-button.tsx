// The shortcut button as its docs preview shows it: hold the keys to press it.
import { CommandButton } from "@/registry/dahomey/evilbuttons/command-button";

export default function CommandButtonDemo() {
  return <CommandButton shortcut="mod+s">Enregistrer</CommandButton>;
}
