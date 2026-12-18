'use client';

/**
 * animated-tabs, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TabsBtn, TabsContent, TabsProvider } from '../../ui/tab';
import { AnimatePresence, motion } from 'motion/react';
import Image from 'next/image';
import React, { useState } from 'react';

const effectArr = [
  {
    id: 1,
    name: 'basic',
  },
  {
    id: 2,
    name: 'hover',
  },
  {
    id: 3,
    name: 'wobbly',
  },
];
function PreviewTab() {
  const [checkEffect, setCheckEffect] = useState('basic');
  return (
    <>
      <div className='flex bg-foreground w-fit ml-auto mb-4 gap-1 p-1 rounded-md text-background'>
        {effectArr?.map((effect, index) => {
          return (
            <>
              <motion.button
                onClick={() => setCheckEffect(effect?.name)}
                className={`py-1 px-3 rounded-md capitalize relative`}
              >
                <span className='z-10 relative'>{effect?.name}</span>
                {checkEffect === effect.name && (
                  <motion.div
                    transition={{
                      layout: {
                        duration: 0.2,
                        ease: 'easeInOut',
                      },
                    }}
                    layoutId={'magnetic'}
                    className='absolute w-full h-full left-0 top-0 bg-[conic-gradient(from_90deg_at_50%_50%,#8494ff_0%,#3749be_50%,#7d8efc_100%)] rounded-md z-1 tab-shadow'
                  />
                )}
              </motion.button>
            </>
          );
        })}
      </div>

      <div className='border bg-surface-1/10 backdrop-blur-xs rounded-md p-4 relative'>
        <TabsProvider
          defaultValue={'design'}
          wobbly={checkEffect === 'wobbly' ? true : false}
          hover={checkEffect === 'hover' ? true : false}
        >
          <div className='flex justify-center mt-2'>
            <div className='flex items-center w-fit bg-surface-3 p-1 text-foreground rounded-md border'>
              <TabsBtn value='design'>
                <span className='relative z-2 uppercase sm:text-base text-xs'>design</span>
              </TabsBtn>
              <TabsBtn value='collaborate'>
                <span className='relative z-2 uppercase sm:text-base text-xs'>collaborate</span>
              </TabsBtn>
              <TabsBtn value='share'>
                <span className='relative z-2 uppercase sm:text-base text-xs'>share</span>
              </TabsBtn>
              <TabsBtn value='publish'>
                <span className='relative z-2 uppercase sm:text-base text-xs'>publish</span>
              </TabsBtn>
            </div>
          </div>
          <TabsContent value='design'>
            <div className='w-full'>
              <Image
                src={
                  '/demo-media/render-speaker.webp'
                }
                width={1000}
                height={1000}
                alt='preview_img'
                className='w-[850px] object-cover h-full mx-auto rounded-md'
              />
            </div>
          </TabsContent>
          <TabsContent value='collaborate'>
            <div className='w-full'>
              <Image
                src={
                  '/demo-media/render-hut.webp'
                }
                width={1000}
                height={1000}
                alt='preview_img'
                className='w-[850px] object-cover h-full mx-auto rounded-md'
              />
            </div>
          </TabsContent>
          <TabsContent value='share'>
            <div className='w-full'>
              <Image
                src={
                  '/demo-media/render-bot-monitor.webp'
                }
                width={1000}
                height={1000}
                alt='preview_img'
                className='w-[850px] object-cover h-full mx-auto rounded-md'
              />
            </div>
          </TabsContent>
          <TabsContent value='publish'>
            <div className='w-full'>
              <Image
                src={
                  '/demo-media/render-calabash.webp'
                }
                width={1000}
                height={1000}
                alt='preview_img'
                className='w-[850px] object-cover h-full mx-auto rounded-md'
              />
            </div>
          </TabsContent>
        </TabsProvider>
      </div>
    </>
  );
}

export default PreviewTab;
