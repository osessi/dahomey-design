"use client";

/**
 * Article Headings demo, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { Button } from "@/registry/dahomey/cojeev/ui/button";
import { ArticleHeadings } from "@/registry/dahomey/cojeev/ui/article-headings";
type Options={variant?:string;size?:string};
const safeSize=(size?:string)=>size==="sm"||size==="lg"?size:"default";
export function ArticleHeadingsExample({variant,size}:Options){
 const [paused,setPaused]=React.useState(false),[replay,setReplay]=React.useState(0);
 const items=[{id:"context",title:"Ideas need a place to return to",meta:"Product notes · 6 min read"},{id:"finish",title:"Small promises, carefully kept",meta:"Field guide · 8 min read"}];
 return <div style={{width:"100%",display:"grid",gap:16}}><ArticleHeadings items={items} size={safeSize(size)} duration={variant==="deliberate"?1200:650} stagger={variant==="deliberate"?220:140} scrambleLength={variant==="deliberate"?7:12} tailChance={variant==="deliberate"?.06:.16} paused={paused} replayKey={replay}/><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><Button size="sm" variant="outline" aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{paused?"Allow motion":"Keep headings still"}</Button><Button size="sm" variant="ghost" onClick={()=>{setPaused(false);setReplay(value=>value+1);}}>Replay decode</Button></div></div>;
}

export default ArticleHeadingsExample;
