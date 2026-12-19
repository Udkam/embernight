import {prepareDykeGrove} from './dyke-grove-stand.js';
import {prepareTownCanopy,thresholdOpening} from './town-clearance.js';
import {groveAllowed} from './grove-bank.js';
import {willowInFrame} from './grove-read.js';
import {inlets} from './inlets.js';

// Classify the original emitters before clustering. Keep the surviving
// lamps on the opposite parapet for the earlier voyage.
const west=[-56.28,9.97,-49.91,28.074];
export function groveFixtures(nodes){
 const retired=new Set(),parapet=new Set();
 for(const prop of [nodes.GroveStone,nodes.GroveFresco,nodes.GroveProp0,nodes.GroveProp1,nodes.GroveProp2,nodes.GroveProp3])
  prop?.traverse(o=>{if(o.isMesh)retired.add(o);});
 nodes.GroveFoundation?.traverse(o=>{if(o.isMesh)parapet.add(o);});
 return (o,v)=>retired.has(o)?1:!parapet.has(o)?0:
  v.x>west[0]&&v.x<west[2]&&v.z>west[1]&&v.z<west[3]?2:3;
}

// The Ink facade retracts vertically with the camera; decide which
// welded trees to lift from their fixed X/Z footprint, never their height.
const spur=([x,,y,r,,z])=>r> -62.63&&x< -48.98&&z>9.31&&y<21.862;
const cliff=([x,,y,r,h,z])=>r> -62.52&&x< -49.26&&z>9.82&&y<31.86&&h> -4.25||
 // The new mill cut replaces two pieces of the old shale under the wheel.
 x> -61.4&&r< -57.04&&y>5.56&&z<9.71&&h>0&&h<.86;
// One independent tree in BrushCliffs, including the disconnected
// ribbons and cards. Keep the north bank and the hunt approach intact.
const willow=([x,bottom,y,r,h,z])=>x> -34.04&&r< -20.34&&bottom> -1.63&&h<7.58&&y>3.69&&z<9.44;
// The smaller western crown is part of the closed orchard. Two gaps
// in its upper silhouette belong to the taller tree behind the gate.
const groveTrees=q=>{
 const [x,bottom,y,r,h,z]=q;
 return willow(q)||x> -51.78&&r< -42.71&&bottom> -1.57&&h<4.56&&y>3.87&&z<7.87&&
  (x> -50.43||h<3.357)&&(y<7.15||h<3.45);
};
const both=q=>willow(q)||cliff(q);
export function groveClearance(nodes,parts){
 const rows=[],pier=parts.PierParchment;
 function collect(group,retire,ink=false){
  group?.traverse(o=>{if(o.isMesh)rows.push({o,retire,ink,masks:new WeakMap()});});
 }
 collect(parts.InkFloor,[thresholdOpening(-62.28,17.76,-57.34,26.316,.003,.43)],true);
 collect(parts.InkBuildings,spur,true);
 collect(nodes.GroveFoundation,[thresholdOpening(...west,.002,1.92)]);
 collect(parts.BrushCliffs,cliff);
 let pierBefore=null;
 function* make(o,retire){
  o.updateWorldMatrix(true,false);
  if(Array.isArray(retire))return yield* prepareTownCanopy(o,retire);
  return (yield* prepareDykeGrove(o,retire))?.geometry;
 }
 return {
  // Oil-press clearance also replaces two of these meshes. Always let
  // it work on its own geometry, and cache a west cut for each version.
  restore(){
   for(const row of rows)if(row.before){
    if(row.o.geometry===row.after)row.o.geometry=row.before;
    row.before=null;
   }
   if(pierBefore!=null){pier.visible=pierBefore;pierBefore=null;}
  },
  draw(s,f,live,wood){
   if(!live)return;
   const c=f.center,open=groveAllowed(s);
   const show=open&&Math.abs(c.x+57.6)<c.w*.5+12&&Math.abs(c.z-19.5)<c.depth+12;
   const north=wood&&willowInFrame(s,f);
   if(!show&&!north&&s.id!=='Grove'&&s.id!=='Ink')return;
   if(show&&pier){pierBefore=pier.visible;pier.visible=false;}
   // Prepare the west-facing facade during the walk in. A direct resume
   // at the fork still publishes the whole cut before its first frame.
   const urgent=show&&c.x-c.w*.5< -47.5||north,until=performance.now()+.86;
   for(const row of rows){
    const {o,retire,ink}=row,old=o.geometry;
    if(wood&&retire!==cliff)continue;
    if(ink?parts.Ink.position.x!==inlets.Ink.x:!open&&!north)continue;
    const mask=north?open?both:groveTrees:retire;
    const masks=mask===both?(row.both??=new WeakMap()):mask===groveTrees?(row.east??=new WeakMap()):row.masks;
    let cut=masks.get(old);
    if(!cut){
     cut={work:make(o,mask)};
     masks.set(old,cut);
    }
    while(cut.work&&(urgent||performance.now()<until)){
     const q=cut.work.next();
     if(q.done){cut.after=q.value;cut.work=null;}
    }
    if((show||north)&&cut.after){row.before=old;row.after=cut.after;o.geometry=cut.after;}
   }
  }
 };
}
