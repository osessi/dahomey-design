"use client";

/**
 * Zone de commentaires, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Composer } from "./composer";
import { CommentThread } from "./thread";
import type { CommentBoxProps, CommentItem, ThreadActions } from "./types";
import { collectAuthors, createId, mapThread, toggleReaction } from "./utils";

import "../../editor/style.css";
import "../../extensions/mention/style.css";
import "../../static-renderer/style.css";

export const CommentBox = ({
  className,
  currentUser = { id: "you", name: "Vous" },
  initialComments = [],
  onDelete,
  onPost,
  onReact,
  placeholder = "Ajouter un commentaire…",
  title = "Commentaires",
  users,
}: CommentBoxProps) => {
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const total = comments.reduce(
    (sum, c) => sum + 1 + (c.replies?.length ?? 0),
    0
  );

  const mentionable = (users ?? collectAuthors(comments)).filter(
    (user) => user.id !== currentUser.id
  );

  const saves = useRef(new Map<string, Promise<string>>());

  const savedIdFor = (id: string) => saves.current.get(id) ?? id;

  const afterSave = async (id: string, run: (savedId: string) => void) => {
    let savedId: string;
    try {
      savedId = await savedIdFor(id);
    } catch {
      return;
    }
    run(savedId);
  };

  const removeLocal = (id: string) =>
    setComments((prev) => mapThread(prev, (c) => (c.id === id ? null : c)));

  const actions: ThreadActions = {
    currentUser,
    mentionable,
    post: async (content, parentId) => {
      const id = createId();
      const comment: CommentItem = {
        author: currentUser,
        content,
        createdAt: new Date().toISOString(),
        id,
      };
      setComments((prev) =>
        parentId
          ? prev.map((c) =>
              c.id === parentId
                ? { ...c, replies: [...(c.replies ?? []), comment] }
                : c
            )
          : [...prev, comment]
      );
      const save = (async () => {
        const savedParentId = parentId ? await savedIdFor(parentId) : undefined;
        const result = await onPost?.(content, savedParentId);
        return typeof result === "string" ? result : id;
      })();
      saves.current.set(id, save);
      try {
        await save;
      } catch (error) {
        removeLocal(id);
        throw error;
      }
    },
    react: (id, emoji) => {
      afterSave(id, (savedId) => onReact?.(savedId, emoji));
      setComments((prev) =>
        mapThread(prev, (c) =>
          c.id === id
            ? { ...c, reactions: toggleReaction(c.reactions ?? [], emoji) }
            : c
        )
      );
    },
    remove: (id) => {
      afterSave(id, (savedId) => onDelete?.(savedId));
      removeLocal(id);
    },
  };

  return (
    <section
      className={cn(
        "bg-background flex flex-col overflow-hidden rounded-2xl border",
        className
      )}
    >
      <header className="flex shrink-0 items-center gap-2 border-b px-4 py-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs tabular-nums">
          {total}
        </span>
      </header>
      {comments.length > 0 ? (
        <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto py-1">
          {comments.map((comment) => (
            <CommentThread
              key={comment.id}
              actions={actions}
              comment={comment}
            />
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground px-4 py-8 text-center text-sm">
          Aucun commentaire pour l'instant. Lancez la discussion.
        </p>
      )}
      <Composer
        author={currentUser}
        className="shrink-0 border-t px-4 py-4"
        mentionable={mentionable}
        onPost={(content) => actions.post(content)}
        placeholder={placeholder}
      />
    </section>
  );
};

export type {
  CommentAuthor,
  CommentBoxProps,
  CommentItem,
  CommentReaction,
  CommentReply,
} from "./types";
