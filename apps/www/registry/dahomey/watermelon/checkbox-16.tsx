'use client'

/**
 * Case de consentement, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId, useState } from 'react'

import { Button } from '@/components/dahomey/button'
import { Checkbox } from '@/components/dahomey/checkbox'
import { Label } from '@/components/dahomey/label'

type CheckboxCopy = {
  description: string
  label: string
}

const checkboxCopy: CheckboxCopy = {
  label: 'Receive email notifications',
  description: 'You confirm that you have read and accepted the current usage guidelines.'
}

const Checkbox16 = () => {
  const id = useId()
  const [isChecked, setIsChecked] = useState<boolean>(true)

  const handleReset = () => {
    setIsChecked(false)
  }

  return (
    <div className='flex max-w-sm items-start gap-3.5'>
      <Checkbox
        id={id}
        checked={isChecked}
        onCheckedChange={(checked) => setIsChecked(checked === true)}
        className='mt-0.5 data-checked:border-primary data-checked:bg-primary'
      />
      <div className='grid gap-2.5'>
        <Label htmlFor={id} className='text-sm leading-4 font-medium'>
          {checkboxCopy.label}
        </Label>
        <p className='text-muted-foreground text-[13px] leading-5'>
          {checkboxCopy.description}
        </p>
        <div className='flex flex-wrap gap-2'>
          <Button variant='outline' size='sm' onClick={handleReset}>
            Reset
          </Button>
          <Button
            size='sm'
            disabled={!isChecked}
            className='bg-primary text-background hover:bg-primary'
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  )
}

export default Checkbox16
