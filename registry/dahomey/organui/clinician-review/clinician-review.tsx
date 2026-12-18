"use client"

/**
 * Clinician review, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CheckIcon, CircleAlertIcon, ClockIcon, Undo2Icon, XIcon } from "lucide-react"

import * as React from "react"

import { Badge } from "@/components/dahomey/badge"
import { Button } from "@/components/dahomey/button"
import { Field, FieldDescription, FieldLabel } from "../ui/field"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemTitle,
} from "../ui/item"
import { Textarea } from "@/components/dahomey/textarea"

export type ReviewStatus =
  "pending" | "approved" | "changes-requested" | "rejected"

export type ReviewDecision = {
  status: ReviewStatus
  /** Who decided, from the `reviewer` prop. */
  reviewer?: string
  /** When, an ISO 8601 date-time. */
  at?: string
  /** Why, required to request changes or reject. */
  comment?: string
}

export type ClinicianReviewProps = React.ComponentProps<"div"> & {
  /**
   * The current decision, `{ status, reviewer?, at?, comment? }`, where status
   * is pending, approved, changes-requested or rejected. Store it with the
   * content it reviews.
   */
  value: ReviewDecision
  /** Called with each new decision, or with pending after an undo. */
  onValueChange: (decision: ReviewDecision) => void
  /** The signed-in clinician, recorded with each decision. */
  reviewer: string
  /** What is being reviewed, such as "Discharge summary". */
  subject?: string
  /** The time recorded with a decision. Defaults to now, as ISO 8601. */
  now?: () => string
  /** Defaults to a UTC date and time such as "Oct 21, 2026, 9:30 AM UTC". */
  formatDate?: (date: string) => string
}

export const reviewStatusLabels: Record<ReviewStatus, string> = {
  pending: "Awaiting review",
  approved: "Approved",
  "changes-requested": "Changes requested",
  rejected: "Rejected",
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
})

function defaultFormatDate(date: string) {
  const time = Date.parse(date)
  return Number.isNaN(time) ? date : `${dateFormat.format(time)} UTC`
}

type Pending = "changes-requested" | "rejected"

// Each status has its own shape, so the badge reads without colour.
function StatusIcon({ status }: { status: ReviewStatus }) {
  switch (status) {
    case "pending":
      return (
        <ClockIcon
          aria-hidden="true"
          data-icon="inline-start"
        />
      )
    case "approved":
      return (
        <CheckIcon
          aria-hidden="true"
          data-icon="inline-start"
        />
      )
    case "changes-requested":
      return (
        <CircleAlertIcon
          aria-hidden="true"
          data-icon="inline-start"
        />
      )
    case "rejected":
      return (
        <XIcon
          aria-hidden="true"
          data-icon="inline-start"
        />
      )
  }
}

/**
 * A clinician's sign-off on AI-generated content, built like shadcn's
 * Confirmation from an Item and Buttons: approve it, or request changes or
 * reject it with a reason. Each decision records who and when, and can be
 * undone. You store the decision; the component holds no state beyond the
 * reason being typed.
 */
export function ClinicianReview({
  value,
  onValueChange,
  reviewer,
  subject = "AI-generated content",
  now = () => new Date().toISOString(),
  formatDate = defaultFormatDate,
  className,
  ...props
}: ClinicianReviewProps) {
  const [asking, setAsking] = React.useState<Pending | null>(null)
  const [comment, setComment] = React.useState("")
  const reasonId = React.useId()
  const reason = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    if (asking) reason.current?.focus()
  }, [asking])

  function decide(status: ReviewStatus, text?: string) {
    onValueChange({ status, reviewer, at: now(), comment: text })
    setAsking(null)
    setComment("")
  }

  const decided = value.status !== "pending"
  return (
    <Item
      data-slot="clinician-review"
      data-status={value.status}
      variant="outline"
      className={className}
      {...props}
    >
      {/* The status is a Badge, as lab results and the charts show theirs,
          and the region announces it with who decided. */}
      <ItemContent aria-live="polite">
        <ItemTitle className="flex-wrap gap-y-1">
          {subject}
          <Badge variant="outline">
            <StatusIcon status={value.status} />
            {reviewStatusLabels[value.status]}
          </Badge>
        </ItemTitle>
        {/* Never clamped: who reviewed it, and when, must read in full. */}
        <ItemDescription className="line-clamp-none">
          {decided
            ? [
                value.reviewer && `By ${value.reviewer}`,
                value.at && formatDate(value.at),
              ]
                .filter(Boolean)
                .join(", ") || "No reviewer recorded."
            : `Review as ${reviewer} before this is used.`}
        </ItemDescription>
        {decided && value.comment && (
          <blockquote className="mt-1 border-l-2 pl-3 text-sm text-muted-foreground">
            {value.comment}
          </blockquote>
        )}
      </ItemContent>
      <ItemActions className="flex-wrap">
        {decided ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onValueChange({ status: "pending" })}
          >
            <Undo2Icon
              aria-hidden="true"
              data-icon="inline-start"
            />
            Undo
          </Button>
        ) : (
          !asking && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAsking("rejected")}
              >
                Reject
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAsking("changes-requested")}
              >
                Request changes
              </Button>
              <Button size="sm" onClick={() => decide("approved")}>
                Approve
              </Button>
            </>
          )
        )}
      </ItemActions>
      {asking && (
        <ItemFooter className="flex-col items-stretch gap-3">
          <Field>
            <FieldLabel htmlFor={reasonId}>
              {asking === "rejected"
                ? "Reason for rejecting"
                : "Changes needed"}
            </FieldLabel>
            <Textarea
              ref={reason}
              id={reasonId}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              required
            />
            <FieldDescription>Recorded with your decision.</FieldDescription>
          </Field>
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setAsking(null)
                setComment("")
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              variant={asking === "rejected" ? "destructive" : "default"}
              disabled={!comment.trim()}
              onClick={() => decide(asking, comment.trim())}
            >
              {asking === "rejected" ? "Reject" : "Request changes"}
            </Button>
          </div>
        </ItemFooter>
      )}
    </Item>
  )
}
