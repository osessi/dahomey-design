"use client";

/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { format, parseISO } from "date-fns";
import { Calendar, Clock, Text, User } from "lucide-react";

import { useCalendar } from "../contexts/calendar-context";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";

import type { IEvent } from "../interfaces";

interface IProps {
  event: IEvent;
  children: React.ReactNode;
}

export function EventDetailsDialog({ event, children }: IProps) {
  const { t } = useCalendar();
  const startDate = parseISO(event.startDate);
  const endDate = parseISO(event.endDate);

  return (
    <>
      <Dialog>
        <DialogTrigger asChild>{children}</DialogTrigger>

        <DialogContent closeLabel={t.close} aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{event.title}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-start gap-2">
              <User aria-hidden="true" className="mt-1 size-4 shrink-0" />
              <div>
                <p className="text-sm font-medium">{t.responsible}</p>
                <p className="text-sm text-muted-foreground">{event.user.name}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Calendar aria-hidden="true" className="mt-1 size-4 shrink-0" />
              <div>
                <p className="text-sm font-medium">{t.start}</p>
                <p className="text-sm text-muted-foreground">{format(startDate, t.dateTime, { locale: t.dfns })}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock aria-hidden="true" className="mt-1 size-4 shrink-0" />
              <div>
                <p className="text-sm font-medium">{t.end}</p>
                <p className="text-sm text-muted-foreground">{format(endDate, t.dateTime, { locale: t.dfns })}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Text aria-hidden="true" className="mt-1 size-4 shrink-0" />
              <div>
                <p className="text-sm font-medium">{t.description}</p>
                <p className="text-sm text-muted-foreground">{event.description}</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
