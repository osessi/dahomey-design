'use client'

/**
 * Cases en cartes, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'

import { Checkbox } from '@/components/dahomey/checkbox'
import { Label } from '@/components/dahomey/label'

const settingOptions = [
  {
    id: 'auto-start',
    label: 'Launch at startup',
    description: 'Starting with your OS.'
  },
  {
    id: 'auto-update',
    label: 'Install updates automatically',
    description: 'Download and install new version'
  }
] as const

type SettingOption = (typeof settingOptions)[number]
type SettingOptionId = SettingOption['id']

const initialCheckedSettings: Record<SettingOptionId, boolean> = {
  'auto-start': true,
  'auto-update': false
}

const Checkbox13 = () => {
  const [checkedSettings, setCheckedSettings] = useState<
    Record<SettingOptionId, boolean>
  >(
    initialCheckedSettings
  )

  const handleCheckedChange = (id: SettingOptionId, checked: boolean) => {
    setCheckedSettings((previousCheckedSettings) => ({
      ...previousCheckedSettings,
      [id]: checked
    }))
  }

  return (
    <div className='space-y-2.5'>
      {settingOptions.map((option) => (
        <Label
          key={option.id}
          htmlFor={option.id}
          className={`hover:bg-accent/40 flex items-start gap-3 rounded-xl border p-3.5  transition-colors ${
            checkedSettings[option.id]
              ? 'border-primary/70 bg-primary/8'
              : 'border-border/70 bg-background'
          }`}
        >
          <Checkbox
            id={option.id}
            checked={checkedSettings[option.id]}
            onCheckedChange={(checked) =>
              handleCheckedChange(option.id, checked === true)
            }
            className='mt-0.5 data-checked:border-primary data-checked:bg-primary data-checked:text-background'
          />
          <div className='grid gap-1 font-normal'>
            <p className='text-sm leading-none font-medium'>{option.label}</p>
            <p className='text-muted-foreground text-[13px] leading-5'>
              {option.description}
            </p>
          </div>
        </Label>
      ))}
    </div>
  )
}

export default Checkbox13
