import {readFileSync} from 'node:fs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {table,workSignal} from '../src/game/ebb/workshops.js';
import {airlockState} from '../src/game/ebb/airlock-layout.js';
import {cos,sin,dist,direction,pathAround,ahead,nearestSafe,areas,inside} from '../src/game/land.js';
import {routeTo,islands} from '../src/game/ebb/delta.js';

const fixtures=JSON.parse(readFileSync(new URL('./ebb-airlock-float81-fixture.json',import.meta.url)));
export function airlockStart(mark='start'){
 const cp=fixtures[mark];
 if(!validCheckpoint(cp))throw Error('original safe journal missing');
 const j=new Crossing(214,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 return j;
}
export function airlockInputs(moves,origin='start'){
 const j=airlockStart(origin),s=j.s,cert=[],actions=[],iFrames={};
 function sync(frames,x=0,y=0,out){
  out?.push([frames,x,y,0]);for(let k=0;k<frames;k++)j.step({x,y});
 }
 for(const [i,k] of moves.entries()){
  const target=table(s)?.docks.find(q=>q.k===k);if(!target)throw Error('airlock anchor '+k);
  if(s.panel)throw Error('expected controllable workshop');
  const travel=[];
  for(let step=0;step<430&&dist(s.p,target)>.293;step++){
   const point=pathAround(s.id,s.p,target)[0]||target,a=direction(s.p,point);
   const n=dist(s.p,point)>.65?6:1;
   sync(n,cos(a),sin(a),travel);
  }
  if(workSignal(s)?.k!==k)throw Error('not in range for real interaction '+k);
  const before=airlockState(s);
  const q=checkpoint(s);
  if(!validCheckpoint(q))throw Error('old state did not save before an actual move');
  iFrames['move'+i]=q;
  actions.push({key:k,travel});
  j.press('interact');sync(12);
  if(airlockState(s).sealed&&!s.panel)sync(55);
  cert.push({anchor:k,before,after:airlockState(s),menu:s.panel?.type,
   advice:s.toast?.msg,position:[s.p.x,s.p.y],wrote:validCheckpoint(checkpoint(s))});
 }
 return {cert,actions,iFrames,rest:s,j};
}

export function ferryConsequence(j){
 const travel=[],s=j.s;
 const send=e=>{travel.push(e);j.press(e);};
 if(s.panel?.type==='talk')send('accept');
 function walk(to,r){
  for(let n=0;n<1300&&dist(s.p,to)>r;n++){
   const p=s.p,id=s.id;
   const target=inside(areas[id],p)&&inside(areas[id],to)?pathAround(id,p,to)[0]||to:to;
   const angle=direction(p,target),x=cos(angle),y=sin(angle);
   const count=dist(p,target)>.5?5:1;
   travel.push([count,x,y,0]);for(let i=0;i<count;i++)j.step({x,y});
   if(s.panel||s.fight)break;
  }
  if(dist(s.p,to)>r+.027)throw Error('unexpected road stop '+s.id);
 }
 send('map');send('loc/Bronchus');send('accept');send('map');
 const road=routeTo(s.id,'Bronchus',s);
 if(!road.length)throw Error('real walking route unavailable');
 for(const {to,path:{points}} of road){
  const from=s.id;
  for(const [i,[x,y]] of points.entries()){
   const point=i===0||i===points.length-1?nearestSafe(i?to:from,{x,y},.59):{x,y};walk(point,.461);
  }
  walk(islands[to],1.676);
  if(s.id!==to)throw Error('not really across original quay '+to);
 }
 walk(islands.Bronchus,1.16);send('interact');
 if(!s.panel?.items.some(q=>q.key==='contest'))throw Error('whale not opening through player action');
 send('#'+s.panel.items.findIndex(i=>i.key==='contest'));
 const e=s.enemies.find(q=>q.model==='BrassWhale');
 if(!e)throw Error('wrong encounter');
 let z,c=0;
 while(c++<780){
  j.step({});
  if((z=s.fight?.strokes?.find(q=>q.shape==='lee')))break;
 }
 travel.push([c,0,0,0]);
 if(!z)throw Error('original court did not show pressure');
 return {travel,state:s,n:z.ribs.length,hp:s.p.hp,record:checkpoint(s)};
}

export function tryAirlockCover(prepared,shared=null){
 const j=new Crossing(214,prepared.record,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 const s=j.s,z=s.fight.strokes.find(q=>q.shape==='lee'),p=s.p,tape=[];
 const target=shared||ahead(z,z.ribs[2].bearing-.14,4.74),before=p.hp;
 for(let n=0;n<420&&z.t<z.wind+.038;n++){
  if(n===26){tape.push('dash');j.press('dash');}
  const v=dist(p,target)>.13?pathAround(s.id,p,target)[0]||target:null;
  const a=v?direction(p,v):null,x=a==null?0:cos(a),y=a==null?0:sin(a);
  const q=tape.at(-1);
  if(Array.isArray(q)&&q[1]===x&&q[2]===y)q[0]++;
  else tape.push([1,x,y,0]);
  j.step({x,y});
 }
 return {target,tape,hit:z.hit,before,hp:p.hp,at:[p.x,p.y],distance:dist(p,target)};
}
