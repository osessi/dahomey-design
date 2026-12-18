"use client";

/**
 * Dialog demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Dialog, {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/registry/dahomey/smoothui/dialog";
import SmoothButton from "@/registry/dahomey/smoothui/smooth-button";
import { useState } from "react";

const DialogScene = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-center p-8">
      <SmoothButton onClick={() => setOpen(true)} variant="candy">
        Edit profile
      </SmoothButton>

      <Dialog
        description="Update your public profile details."
        footer={
          <SmoothButton onClick={() => setOpen(false)} variant="candy">
            Save
          </SmoothButton>
        }
        onOpenChange={setOpen}
        open={open}
        title="Edit profile"
      >
        <p className="text-muted-foreground text-sm">
          Changes apply to your workspace profile and public bio.
        </p>
      </Dialog>
    </div>
  );
};

const AlertDialogScene = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-center p-8">
      <SmoothButton onClick={() => setOpen(true)} variant="outline">
        Delete account
      </SmoothButton>

      <AlertDialog
        description="This permanently deletes your account and all workspace data."
        footer={
          <>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-gradient-to-b from-primary to-primary text-background hover:from-primary hover:to-primary">
              Delete
            </AlertDialogAction>
          </>
        }
        onOpenChange={setOpen}
        open={open}
        title="Delete account?"
      />
    </div>
  );
};

export const demoScenes = {
  "Alert Dialog": AlertDialogScene,
  Dialog: DialogScene,
  Features: DialogScene,
};

export default function DialogDemo() {
  return <DialogScene />;
}
