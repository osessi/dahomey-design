"use client";

/**
 * Image Masking demo, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoPhoto, demoPhotoAlt } from "./media";
import * as React from "react";
import { Button } from "@/registry/dahomey/cojeev/ui/button";
import { LinearModal } from "@/registry/dahomey/cojeev/ui/linear-modal";
import { ImageMasking } from "@/registry/dahomey/cojeev/ui/image-masking";
import { Swapy } from "@/registry/dahomey/cojeev/ui/swapy";
import { ShapeArtwork } from "@/registry/dahomey/cojeev/ui/shape-artwork";
import type { SignatureShapeName } from "@/registry/dahomey/cojeev/lib/signature-shapes";
import type { ExampleProps } from "./types";

const layoutStudyImage=demoPhoto(0);
export function LinearModalExample({variant}:ExampleProps){return <LinearModal title="Room for good ideas" description="A quiet place to collect, connect and continue." src={layoutStudyImage} alt={demoPhotoAlt(0)} variant={variant==="compact"?"compact":"card"}><p>Some ideas arrive as fragments. Give them somewhere to land, and a small thread to follow back.</p><p>Our shapes share the same warm paper, precise ink and gentle colors as the tools around them.</p></LinearModal>;}
export function ImageMaskingExample({variant}:ExampleProps){
 const [shape,setShape]=React.useState<SignatureShapeName>("clover-soft");
 return <div style={{display:"grid",gap:20,width:"100%"}}><ImageMasking src={layoutStudyImage} alt={demoPhotoAlt(0)} shape={shape} method={variant==="clip"?"clip":"mask"} caption="A familiar landscape, seen through a different shape."/><div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10}}>{(["clover-soft","daisy-12","pebble-soft"] as const).map(name=><Button key={name} size="sm" variant="secondary" aria-pressed={shape===name} onClick={()=>setShape(name)}>{name.replaceAll("-"," ")}</Button>)}</div></div>;
}
export function SwapyExample({variant}:ExampleProps){
 const [order,setOrder]=React.useState<string[]>([]);
 const items=[{id:"collect",label:"Collect",content:<ShapeArtwork name="daisy-12" tone="pink" width={100} height={100}/>},{id:"connect",label:"Connect",content:<ShapeArtwork name="clover-soft" tone="olive" width={100} height={100}/>},{id:"continue",label:"Continue",content:<ShapeArtwork name="pebble-soft" tone="blue" width={100} height={100}/>},{id:"grow",label:"Grow",content:<ShapeArtwork name="petal-7" tone="yellow" width={100} height={100}/>}];
 return <div style={{display:"grid",gap:16,width:"100%"}}><Swapy items={items} order={order} onOrderChange={setOrder} variant={variant==="list"?"list":"grid"}/><Button variant="secondary" onClick={()=>setOrder(items.map(item=>item.id))}>Restore original order</Button></div>;
}

export default ImageMaskingExample;
