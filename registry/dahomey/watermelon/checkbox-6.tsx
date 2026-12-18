'use client'

/**
 * Cases en étiquettes, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'

import { Badge } from '@/components/dahomey/badge'
import { Checkbox } from '@/components/dahomey/checkbox'

const snacks = ['Salad', 'Wrap', 'Juice'] as const

type Snack = (typeof snacks)[number]

const Checkbox6 = () => {
  const [selectedSnacks, setSelectedSnacks] = useState<Snack[]>([
    'Salad',
    'Wrap'
  ])

  const handleCheckedChange = (snack: Snack, checked: boolean) => {
    setSelectedSnacks((previousSelectedSnacks) =>
      checked
        ? previousSelectedSnacks.includes(snack)
          ? previousSelectedSnacks
          : [...previousSelectedSnacks, snack]
        : previousSelectedSnacks.filter((selectedSnack) => selectedSnack !== snack)
    )
  }

  return (
    <div className='flex items-center gap-2.5'>
      {snacks.map((snack) => (
        <Badge
          key={snack}
          variant='secondary'
          className='relative rounded-lg px-3 py-4'
        >
          <Checkbox
            id={snack}
            checked={selectedSnacks.includes(snack)}
            onCheckedChange={(checked) =>
              handleCheckedChange(snack, checked === true)
            }
            className={`pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 data-checked:border-primary data-checked:bg-primary   ${
              selectedSnacks.includes(snack)
                ? 'opacity-100'
                : 'opacity-0'
            }`}
          />
          <label
            htmlFor={snack}
            className={`cursor-pointer select-none text-sm after:absolute after:inset-0 ${
              selectedSnacks.includes(snack) ? 'pl-5' : ''
            }`}
          >
            {snack}
          </label>
        </Badge>
      ))}
    </div>
  )
}

export default Checkbox6
