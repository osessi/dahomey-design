/**
 * Onglets verticaux à compteurs, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/dahomey/tabs'
import { Button } from '@/components/dahomey/button'

const taskBoard = [
  {
    name: 'To-Do',
    value: 'todo',
    count: 12,
    badgeColor: 'bg-surface-3 text-foreground/80 group-data-[state=active]:bg-foreground/80 group-data-[state=active]:text-background dark:group-data-[state=active]:bg-muted-foreground/40 dark:group-data-[state=active]:text-foreground',
    content:
      'Review your pending items. Outstanding tasks that need your attention soon, including project briefs, design reviews, and client follow-ups.'
  },
  {
    name: 'In Progress',
    value: 'in-progress',
    count: 4,
    badgeColor: 'bg-primary/15 text-primary group-data-[state=active]:bg-foreground/80 group-data-[state=active]:text-background dark:group-data-[state=active]:bg-muted-foreground/40 dark:group-data-[state=active]:text-foreground',
    content:
      'Track active assignments. Work that is currently being tackled by you or your team, along with real-time status updates and collaboration notes.'
  },
  {
    name: 'Done',
    value: 'done',
    count: 28,
    badgeColor: 'bg-brand-3/15 text-brand-3 group-data-[state=active]:bg-foreground/80 group-data-[state=active]:text-background dark:group-data-[state=active]:bg-muted-foreground/40 dark:group-data-[state=active]:text-foreground',
    content:
      'View completed objectives. A historical log of finished tasks and resolved tickets that have been verified, approved, and officially closed.'
  }
]

const Tabs18 = () => {
  return (
      <Tabs defaultValue='todo' orientation='vertical' className='w-full flex gap-2.5 sm:gap-6 min-h-[200px] px-1'>
        <TabsList className='bg-transparent h-full flex-col shrink-0 justify-start space-y-1 p-0 rounded-none'>
          {taskBoard.map(tab => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className='group w-full justify-between rounded-xl px-2 sm:px-4 py-1 data-[state=active]:bg-primary data-[state=active]:text-background dark:data-[state=active]:bg-surface-2 dark:data-[state=active]:text-foreground data-[state=active]:shadow-md dark:data-[state=active]:border-transparent transition-all'
            >
              <span className='font-semibold text-[11px] sm:text-sm'>{tab.name}</span>
              <span
                className={`px-1.5 sm:px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] font-bold tabular-nums transition-colors ${tab.badgeColor}`}
              >
                {tab.count}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        <div className='flex-1 py-1'>
          {taskBoard.map(tab => (
            <TabsContent key={tab.value} value={tab.value} className='m-0 animate-in slide-in-from-right-4 fade-in duration-500'>
              <div className='rounded-xl border bg-card p-4 sm:p-6 flex flex-col gap-2'>
                <div className='flex items-center justify-between border-b border-border/50 pb-3'>
                  <h4 className='text-base sm:text-lg font-bold tracking-tight text-foreground'>
                    {tab.name} Queue
                  </h4>
                  <div className='text-muted-foreground hidden sm:block text-[10px] sm:text-xs font-bold bg-muted px-2 py-0.5 sm:px-3 sm:py-1 rounded-full'>
                    {tab.count} Items
                  </div>
                </div>
                <p className='mt-1 text-muted-foreground text-[13px] sm:text-sm'>
                  {tab.content}
                </p>
                <div className='flex justify-end'>
                  <Button variant="link" className='h-auto p-0 text-[11px] sm:text-xs font-semibold text-primary hover:underline underline-offset-4'>
                    View all {tab.name.toLowerCase()} tasks
                  </Button>
                </div>
              </div>
            </TabsContent>
          ))}
        </div>
      </Tabs>
  )
}

export default Tabs18
