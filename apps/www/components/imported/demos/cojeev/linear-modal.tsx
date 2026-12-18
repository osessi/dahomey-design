"use client";

/**
 * Linear Modal demo, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/* eslint-disable @next/next/no-img-element -- Authored inline SVG data; copied examples have no Next dependency or image request. */
import { demoPhoto, demoPhotoAlt } from "./media";
import * as React from "react";
import { Button } from "@/registry/dahomey/cojeev/ui/button";
import { Icon } from "@/registry/dahomey/cojeev/ui/icon";
import { Input } from "@/registry/dahomey/cojeev/ui/input";
import { Label } from "@/registry/dahomey/cojeev/ui/label";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
} from "@/registry/dahomey/cojeev/ui/dialog";
import { LinearModal } from "@/registry/dahomey/cojeev/ui/linear-modal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNavigation,
  CarouselPrevious,
  CarouselNext,
} from "@/registry/dahomey/cojeev/ui/carousel";
import type { ExampleProps } from "./types";

const study = demoPhoto(0);

export function DialogExample({ variant }: ExampleProps) {
  const appearance =
    variant === "editor" || variant === "exhibit" ? variant : "confirmation";
  const [open, setOpen] = React.useState(false),
    [name, setName] = React.useState("Room for good ideas"),
    [draft, setDraft] = React.useState(name),
    [kept, setKept] = React.useState(false);
  const id = React.useId();
  return (
    <div className="v-dialog-example">
      <div className="v-dialog-example__slip">
        <span className="v-dialog-example__eyebrow">
          One note. Three moments.
        </span>
        <strong>{name}</strong>
        <p>Confirm a choice, shape a draft or look a little closer.</p>
      </div>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (value) setDraft(name);
        }}
      >
        <DialogTrigger asChild>
          <Button>
            <Icon name="plus" />
            Open note
          </Button>
        </DialogTrigger>
        <DialogContent appearance={appearance} showCloseButton>
          <DialogHeader>
            <span className="v-dialog__stamp" aria-hidden="true">
              <Icon
                name={
                  appearance === "editor"
                    ? "pencil"
                    : appearance === "exhibit"
                      ? "eye"
                      : "bookmark"
                }
              />
            </span>
            <DialogTitle>
              {appearance === "confirmation"
                ? "Give this idea a home."
                : appearance === "editor"
                  ? "A name worth keeping."
                  : name}
            </DialogTitle>
            <DialogDescription>
              {appearance === "confirmation"
                ? "Keep this note in the local sample collection. Nothing is sent anywhere."
                : appearance === "editor"
                  ? "A small change to this sample note. Cancel leaves the original intact."
                  : "A field study in colour, contour and a little room to think."}
            </DialogDescription>
          </DialogHeader>
          <DialogBody aria-label="Note detail">
            {appearance === "confirmation" ? (
              <p style={{ margin: 0, lineHeight: 1.7 }}>
                <strong>{name}</strong>
                <br />
                An idea can start small. Keep it nearby until the next piece
                arrives.
              </p>
            ) : appearance === "editor" ? (
              <form
                id={id}
                style={{ display: "grid", gap: 12, padding: 12 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (draft.trim()) {
                    setName(draft.trim());
                    setOpen(false);
                  }
                }}
              >
                <Label htmlFor={`${id}-name`}>Note name</Label>
                <Input
                  id={`${id}-name`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  appearance="editorial"
                  autoComplete="off"
                  required
                  maxLength={80}
                />
                <small>Up to 80 characters. Saved in this example only.</small>
              </form>
            ) : (
              <div className="v-dialog__exhibit">
                <img
                  src={study}
                  alt={demoPhotoAlt(0)}
                />
                <div>
                  <strong>Collect. Connect. Continue.</strong>
                  <p style={{ lineHeight: 1.7 }}>
                    A simple composition with a clear centre of attention. The
                    ink line carries your eye through it.
                  </p>
                  <dl>
                    <dt>Medium</dt>
                    <dd>Locally authored SVG</dd>
                    <dt>Collection</dt>
                    <dd>Notebook studies ·01</dd>
                  </dl>
                </div>
              </div>
            )}
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            {appearance === "editor" ? (
              <Button type="submit" form={id} disabled={!draft.trim()}>
                Save name
                <Icon name="arrow-right" />
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setKept(!kept);
                  setOpen(false);
                }}
              >
                {kept ? "Remove from collection" : "Keep this note"}
                <Icon name="bookmark" />
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <p role="status">
        {kept ? "Kept in this sample collection." : "Not yet kept."} Current
        name: {name}.
      </p>
    </div>
  );
}

export function LinearModalExample({ variant }: ExampleProps) {
  const [saved, setSaved] = React.useState<number[]>([]);
  const mode =
    variant === "centered" || variant === "gallery" || variant === "compact"
      ? variant
      : "card";
  const titles = [
    "Room for good ideas",
    "A line worth following",
    "The space between",
  ];
  const images = [
    study,
    demoPhoto(1),
    demoPhoto(2),
  ];
  const alts = [demoPhotoAlt(0), demoPhotoAlt(1), demoPhotoAlt(2)];
  const detail = (index: number) => (
    <LinearModal
      title={titles[index]}
      eyebrow={`Notebook study ·0${index + 1}`}
      description="A quiet place to collect, connect and continue."
      src={images[index]}
      alt={alts[index]}
      variant={
        mode === "centered"
          ? "centered"
          : mode === "compact"
            ? "compact"
            : "card"
      }
    >
      <p>
        Some ideas arrive as fragments. Give them somewhere to land, and a small
        thread to follow back.
      </p>
      <p>
        One clear subject. Two fine lines. Enough space for the next thought.
      </p>
      <div
        style={{
          display: "flex",
          gap: 16,
          alignItems: "center",
          flexWrap: "wrap",
          padding: "12px 0",
        }}
      >
        <Button
          variant="accent"
          onClick={() =>
            setSaved((current) =>
              current.includes(index)
                ? current.filter((value) => value !== index)
                : [...current, index],
            )
          }
          aria-pressed={saved.includes(index)}
        >
          <Icon name="bookmark" />
          {saved.includes(index) ? "Remove study" : "Keep this study"}
        </Button>
        <span role="status">
          {saved.includes(index)
            ? "Kept locally in this example."
            : "A local notebook study."}
        </span>
      </div>
    </LinearModal>
  );
  return (
    <div className="v-linear-example" data-theme={mode}>
      <header>
        <span className="v-dialog-example__eyebrow">
          From a glimpse to the whole story
        </span>
        <h3>A closer look, without losing your place.</h3>
        <p>
          Open the study. Follow the image and title into the detail, then close
          to return.
        </p>
      </header>
      {mode === "gallery" ? (
        <Carousel className="v-linear-example__gallery">
          <CarouselContent scrollbar aria-label="Notebook studies">
            {titles.map((title, index) => (
              <CarouselItem key={title}>{detail(index)}</CarouselItem>
            ))}
          </CarouselContent>
          <CarouselNavigation>
            <span>Three studies · swipe or use the arrows</span>
            <CarouselPrevious />
            <CarouselNext />
          </CarouselNavigation>
        </Carousel>
      ) : (
        detail(0)
      )}
      <p role="status">
        {saved.length
          ? `${saved.length} ${saved.length === 1 ? "study" : "studies"} kept. Your collection stays when you change the view.`
          : "Open a study to keep it in this sample collection."}
      </p>
    </div>
  );
}

export default LinearModalExample;
