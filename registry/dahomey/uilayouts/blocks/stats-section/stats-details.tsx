/**
 * stats-details, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from 'react'
import { TrendingUp, Users, Database } from 'lucide-react'

const stats = [
  {
    label: 'Revenue Growth',
    value: '+142%',
    description: 'Year-over-year increase in recurring revenue streams.',
    icon: <TrendingUp className="w-5 h-5" />,
  },
  {
    label: 'Customer Retention',
    value: '94%',
    description: 'Average retention rate across our enterprise tier.',
    icon: <Users className="w-5 h-5" />,
  },
  {
    label: 'Data Processed',
    value: '14PB',
    description: 'Petabytes of raw telemetry processed daily across nodes.',
    icon: <Database className="w-5 h-5" />,
  },
]

export const DetailedStats = () => {
  return (
    <section className="bg-surface-1 min-h-screen flex flex-col justify-center">
      <div className="max-w-7xl mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="group p-8 rounded-2xl relative overflow-hidden bg-surface-1 border border-border hover:border-border transition-colors"
            >
              <article className="relative z-10">
                <div className="size-8 rounded-lg bg-surface-1 group-hover:bg-primary border border-border flex items-center justify-center text-lg font-bold text-foreground mb-6 group-hover:text-background transition-colors">
                  {stat.icon}
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest group-hover:text-background text-muted-foreground mb-2">
                  {stat.label}
                </h3>
                <p className="text-4xl font-semibold tracking-tight group-hover:text-background text-foreground mb-4">
                  {stat.value}
                </p>
                <p className="text-sm group-hover:text-background text-muted-foreground text-pretty leading-relaxed">
                  {stat.description}
                </p>
              </article>
              <img
                src="/demo-media/render-mouse.webp"
                alt="supportive img"
                className="absolute top-0 left-0 w-full object-fill opacity-0 group-hover:opacity-100 pointer-events-none"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
