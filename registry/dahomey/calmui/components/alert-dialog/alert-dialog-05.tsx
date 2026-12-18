"use client";

/**
 * Alert Dialog with Input Confirmation, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../primitives/alert-dialog";
import { Button } from "@/components/dahomey/button";
import { Field, FieldLabel } from "../../primitives/field";
import { Input } from "@/components/dahomey/input";

const PROJECT_NAME = "acme-web";

export default function AlertDialogConfirmWithInputDemo() {
  const [confirmation, setConfirmation] = useState("");
  const isConfirmed = confirmation === PROJECT_NAME;

  return (
    <AlertDialog onOpenChange={() => setConfirmation("")}>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        Delete Project
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the {PROJECT_NAME} project and all of its
            deployments. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Field>
          <FieldLabel htmlFor="confirm-project-name">
            Type {PROJECT_NAME} to confirm
          </FieldLabel>
          <Input
            autoComplete="off"
            id="confirm-project-name"
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder={PROJECT_NAME}
            value={confirmation}
          />
        </Field>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={!isConfirmed} variant="destructive">
            Delete project
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
