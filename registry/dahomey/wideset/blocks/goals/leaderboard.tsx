'use client';

/**
 * Goals, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): whole-row link done with a stretched <a>; Table has no row link.
import { ArrowDownIcon, ArrowUpIcon } from "../../lib/icons";
import { ProgressBar } from '../../ui/progress-bar/ProgressBar';
import { Table } from '../../ui/table/Table';

import { mariam, type Standing } from './data';
import { formatShare, formatUsd } from './format';
import { PersonAvatar } from './person-avatar';

/**
 * The table sits in a card, edge to edge: the outer cells are inset like the card's title, and
 * the last row leaves its line to the card's border.
 */
const IN_CARD =
  '[&_tr>*:first-child]:pl-ws-11 [&_tr>*:last-child]:pr-ws-11 [&_tbody>tr:last-child>*]:border-b-0';

/** Where a person moved since last week: a quiet arrow and the places, or a dash. */
function RankChange({ from, to }: { from: number; to: number }) {
  const places = from - to;
  if (places === 0)
    return (
      <span className="text-ws-static-subtle">
        <span aria-hidden="true">–</span>
        <span className="sr-only">No change</span>
      </span>
    );
  const Arrow = places > 0 ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span className="gap-ws-2 text-ws-static-subtle inline-flex items-center">
      <Arrow aria-hidden="true" className="size-ws-8" />
      <span className="sr-only">{places > 0 ? 'Up' : 'Down'} </span>
      {Math.abs(places)}
    </span>
  );
}

/**
 * The team ranked by what it closed this quarter, each with the share of their quota and how far
 * they moved since last week. The share is progress to a target, so it is the bar the goals above
 * use (`ProgressBar`, positive once the quota is met), with the percentage beside it. No medals
 * and no podium: the rank is a number. The signed-in person's row says "(you)" after the name;
 * no selected fill, since nothing in the table is selected. A row opens the person's profile.
 */
export function Leaderboard({ standings }: { standings: Standing[] }) {
  const ranked = [...standings].sort((a, b) => b.revenue - a.revenue);

  return (
    <Table size="md" interactive aria-label="Leaderboard" className={IN_CARD}>
      <Table.Head>
        <Table.Row>
          <Table.Header align="right" className="w-[3rem]">
            Rank
          </Table.Header>
          <Table.Header>Person</Table.Header>
          <Table.Header align="right" className="whitespace-nowrap">
            Closed revenue
          </Table.Header>
          <Table.Header className="w-[13rem] whitespace-nowrap">Share of quota</Table.Header>
          <Table.Header align="right" className="whitespace-nowrap">
            Since last week
          </Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {ranked.map(({ person, revenue, quota, lastWeek }, index) => {
          const you = person.id === mariam.id;
          const share = revenue / quota;
          return (
            <Table.Row key={person.id} className="relative">
              <Table.Cell align="right" className="tabular-nums">
                {index + 1}
              </Table.Cell>
              <Table.Cell>
                <span className="gap-ws-5 flex items-center">
                  <PersonAvatar
                    size="sm"
                    name={person.name}
                    initials={person.initials}
                    color={person.color}
                    aria-hidden
                  />
                  {/* The name's link stretches over the whole row: one target, the hover on every cell. */}
                  <a
                    href={`#members/${person.id}`}
                    className="text-ws-static-strong focus-visible:wds-focus-visible outline-ws-dynamic-primary-strong-default after:inset-ws-0 truncate after:absolute"
                  >
                    {person.name}
                    {you && <span className="text-ws-static-subtle"> (you)</span>}
                  </a>
                </span>
              </Table.Cell>
              <Table.Cell align="right">
                <span className="typography-number-sm text-ws-static-strong tabular-nums">
                  {formatUsd(revenue)}
                </span>
              </Table.Cell>
              <Table.Cell>
                <span className="gap-ws-7 flex items-center">
                  <ProgressBar
                    value={Math.min(revenue, quota)}
                    max={quota}
                    status={share >= 1 ? 'success' : 'default'}
                    aria-label={`${person.name}, share of quota`}
                  />
                  <span className="w-[2.5rem] shrink-0 text-right tabular-nums">
                    {formatShare(share)}
                  </span>
                </span>
              </Table.Cell>
              <Table.Cell align="right" className="tabular-nums">
                <RankChange from={lastWeek} to={index + 1} />
              </Table.Cell>
            </Table.Row>
          );
        })}
      </Table.Body>
    </Table>
  );
}
