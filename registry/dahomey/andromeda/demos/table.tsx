'use client'

/**
 * Table, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'
import { themeColor } from '../components/lib/utils'
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell, TableStyles } from '../components/Table'

export default function TableDemo() {
  const [sort, setSort] = useState<'asc' | 'desc'>('asc')
  const rows = [
    { id: 'AB-00032734', part: 'X60 BJGJ29839281', source: 'US, Denver - 24071',       lvl: 66, vol: '10.9985' },
    { id: 'AB-00032612', part: 'X62 BAGJ28599202', source: 'US, New York - 25018',     lvl: 86, vol: '7.28699' },
    { id: 'AB-00032736', part: 'X61 BHH09027512',  source: 'US, San Francisco - 27381', lvl: 75, vol: '8.85221' },
  ]
  return (
    <div style={{ width: '100%', position: 'relative', background: themeColor.surface.raised }}>
      <TableStyles />
      <Table>
        <TableHead>
          <TableRow hoverable={false}>
            <TableHeader>Order ID</TableHeader>
            <TableHeader>Part ID</TableHeader>
            <TableHeader>Source Location</TableHeader>
            <TableHeader
              sort={sort}
              style={{ cursor: 'pointer' }}
              onClick={() => setSort(s => s === 'asc' ? 'desc' : 'asc')}
            >
              Source Level
            </TableHeader>
            <TableHeader align="right">Total Volume</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={r.id} selected={i === 1}>
              <TableCell muted>{r.id}</TableCell>
              <TableCell>{r.part}</TableCell>
              <TableCell muted>{r.source}</TableCell>
              <TableCell>{r.lvl}%</TableCell>
              <TableCell align="right">{r.vol}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
