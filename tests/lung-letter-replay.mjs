import {readFileSync} from 'node:fs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {letter,deepSignal} from '../src/game/ebb/passage.js';
import {routeTo,islands} from '../src/game/ebb/delta.js';
import {cos,sin,dist,direction,pathAround,nearestSafe,inside,areas} from '../src/game/land.js';

const fixtures=JSON.parse(readFileSync(new URL('./ebb-lung-letter82-fixture.json',import.meta.url)));
export function startLung(source='bare',save=fixtures[source]){
 if(!validCheckpoint(save))throw Error('original raw route archive invalid');
 const j=new Crossing(214,save,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 return j;
}
export function walkGills(j){
 const s=j.s,frames=[];
 const press=q=>{frames.push(q);j.press(q);};
 if(s.panel?.type==='talk')press('accept');
 press('map');press('loc/Gills');press('accept');press('map');
 const road=routeTo(s.id,'Gills',s);
 if(!road.length)throw Error('could not route along the actual plank road');
 function walk(to,radius){
  for(let n=0;n<900&&dist(s.p,to)>radius;n++){
   const id=s.id,p=s.p;
   const q=inside(areas[id],p)&&inside(areas[id],to)?pathAround(id,p,to)[0]||to:to;
   const dir=direction(p,q),x=cos(dir),y=sin(dir),cnt=dist(p,q)>.59?6:1;
   frames.push([cnt,x,y,0]);
   for(let k=0;k<cnt;k++)j.step({x,y});
   if(s.panel||s.death)throw Error('unexpected modal or death in the branch '+s.id);
   if(s.id==='Gills'&&s.fight)return;
  }
  if(dist(s.p,to)>radius+.126)throw Error('route stopped '+s.id);
 }
 for(const {to,path:{points}} of road){
  const from=s.id;
  for(const [i,[x,y]] of points.entries()){
   const point=i===0||i===points.length-1?nearestSafe(i?to:from,{x,y},.59):{x,y};
   walk(point,.461);
   if(s.id==='Gills'&&s.fight)break;
  }
  if(!(s.id==='Gills'&&s.fight))walk(islands[to],1.676);
  if(s.id!==to)throw Error('crossing not reached '+to);
 }
 return {frames,id:s.id,at:[s.p.x,s.p.y],hp:s.p.hp,workshop:s.tide.arc.workshops,read:s.tide.arc.readings,
  state:checkpoint(s),entry:letter('Bronchus'),target:deepSignal(s)?.id};
}
