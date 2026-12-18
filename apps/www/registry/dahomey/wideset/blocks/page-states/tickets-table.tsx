'use client';

/**
 * Page states, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StatusBadge } from '../../ui/status-badge/StatusBadge';
import { type StatusBadgeProps } from '../../ui/status-badge/StatusBadge.types';
import { Table } from '../../ui/table/Table';

import type { Ticket } from './data';
import { formatDate } from './format';

/** A ticket's colour by meaning: being worked on, waiting for an answer, done. */
const STATUS_COLOR: Record<Ticket['status'], StatusBadgeProps['color']> = {
  Open: 'info',
  Pending: 'notice',
  Solved: 'positive',
};

/**
 * What the failed module holds once Retry gets through: the customer's tickets, in the same four
 * columns as the other tables, so the skeleton before it keeps its shape.
 */
export function TicketsTable({ tickets }: { tickets: Ticket[] }) {
  return (
    <Table aria-label="Support tickets" className="w-full table-fixed whitespace-nowrap">
      <Table.Head>
        <Table.Row>
          <Table.Header>Ticket</Table.Header>
          <Table.Header className="w-[7rem]">Status</Table.Header>
          <Table.Header className="w-[7.75rem]">Opened</Table.Header>
          <Table.Header align="right" className="w-[6.5rem]">
            Replies
          </Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {tickets.map((ticket) => (
          <Table.Row key={ticket.id}>
            <Table.Cell truncate>
              <span className="text-ws-static-strong">{ticket.subject}</span>
            </Table.Cell>
            <Table.Cell>
              <StatusBadge size="sm" color={STATUS_COLOR[ticket.status]}>
                {ticket.status}
              </StatusBadge>
            </Table.Cell>
            <Table.Cell className="tabular-nums">{formatDate(ticket.opened)}</Table.Cell>
            <Table.Cell align="right" className="tabular-nums">
              {ticket.replies}
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}
