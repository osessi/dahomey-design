'use client'

/**
 * Cases à rosette, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'

import { Rosette as CircleCheckIcon } from "./kit/rosette";

import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'

type CheckboxColorId = 'destructive' | 'info' | 'success'

type CheckboxColorOption = {
  ariaLabel: string
  className: string
  id: CheckboxColorId
}

const checkboxColorOptions: readonly CheckboxColorOption[] = [
  {
    id: 'destructive',
    ariaLabel: 'Color destructive',
    className:
      'bg-destructive focus-visible:ring-destructive/20 data-checked:text-destructive dark:focus-visible:ring-destructive/40'
  },
  {
    id: 'info',
    ariaLabel: 'Color info',
    className:
      'bg-primary focus-visible:ring-primary/20 data-checked:text-primary'
  },
  {
    id: 'success',
    ariaLabel: 'Color success',
    className:
      'bg-brand-3 focus-visible:ring-brand-3/20 data-checked:text-brand-3'
  }
]

const Checkbox12 = () => {
  const [checkedColors, setCheckedColors] = useState<
    Record<CheckboxColorId, boolean>
  >({
    destructive: true,
    info: true,
    success: true
  })

  const handleCheckedChange = (
    id: CheckboxColorOption['id'],
    checked: boolean
  ) => {
    setCheckedColors((previousCheckedColors) => ({
      ...previousCheckedColors,
      [id]: checked
    }))
  }

  return (
    <div className='flex items-center gap-3'>
      {checkboxColorOptions.map((option) => (
        <CheckboxPrimitive.Root
          key={option.id}
          data-slot='checkbox'
          checked={checkedColors[option.id]}
          onCheckedChange={(checked) =>
            handleCheckedChange(option.id, checked === true)
          }
          className={`peer grid size-7 shrink-0 place-items-center rounded-full border border-transparent outline-none transition-all hover:scale-[1.02] focus-visible:ring-[3px] ${option.className}`}
          aria-label={option.ariaLabel}
        >
          <CheckboxPrimitive.Indicator
            data-slot='checkbox-indicator'
            className='grid place-items-center text-current transition-none'
          >
            <CircleCheckIcon className='size-5 fill-background stroke-current' />
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
      ))}
    </div>
  )
}

export default Checkbox12
