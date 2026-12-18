"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/dahomey/ui/dialog";
import { Button } from "@/registry/dahomey/ui/button";

const field =
  "h-9 w-full rounded-md bg-secondary px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export default function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="primary" />}>Modifier le profil</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modifier le profil</DialogTitle>
          <DialogDescription>Choisis comment ton nom apparaît à ton équipe. Les changements s’appliquent tout de suite.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium">
            Nom
            <input className={field} name="name" defaultValue="Sêssi Kakpo" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Identifiant
            <input className={field} name="username" defaultValue="@osessi" />
          </label>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Annuler</DialogClose>
          <DialogClose render={<Button variant="primary" />}>Enregistrer</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
