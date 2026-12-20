import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {turtleMarks} from './ebb-turtle-burden-replay.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {driftActions,driftStory,trestleCrank} from '../src/game/ebb/drift.js';
import {axle,driftId,mooringId} from '../src/game/ebb/drift-layout.js';
import {ahead,direction,dist,local,pathAround,wrap} from '../src/game/land.js';

const stick=(a,r=1)=>({x:r*Math.cos(a),y:r*Math.sin(a)});
const toward=(s,v)=>stick(direction(s.p,pathAround(s.id,s.p,v)[0]||v));
const pin=local(driftId,[axle.x,axle.y]),pivot=ahead(pin,Math.PI,1.62);

// Walk only to the requested households. The clock, not proximity alone,
// determines whether an actual interaction can free that boat.
export function chooseHomes(mask,cut){
 let started=0;
 return ({s,command})=>{
  const b=s.fight,q=b?.drift,p=s.p;
  if(s.id!==driftId||!q||q.axle||q.cords===7||b.key.startsWith('encore'))return;
  if(q.cords===mask&&!cut)return;
  if(p.flasks&&p.hp<55&&!p.healCD&&!p.swing&&!p.buffer.some(k=>k.key==='heal'))command('heal');
  if(q.cords!==mask){
   const post=driftActions(s).filter(a=>a.id==='driftCord'&&(mask&(1<<a.n)))
    .sort((a,b)=>dist(a.pos,p)-dist(b.pos,p))[0];
   if(!post)return;
   const d=dist(p,post.pos);
   if(post.on&&d<1.62){command('interact');return {};}
   if(d>4.73&&p.steps&&!p.dashCD&&!p.dodge)command('dash');
   return d<1.1?{}:toward(s,post.pos);
  }
  if(started&&(b.timer<started||b.timer>started+1.45))started=0;
  if(!started){
   if(dist(p,pivot)>.399)return toward(s,pivot);
   const a=direction(p,pin);
   if(Math.abs(wrap(p.a-a))>.178)return stick(a,.494);
   started=b.timer;command('heavy');
  }
  return {heavy:b.timer-started<.645};
 };
}

export function savedHouses(mask,cut){
 const out={};
 function save(label,s){
  if(out[label])return;
  const cp=checkpoint(s);
  assert.ok(validCheckpoint(cp),label);
  out[label]=cp;
 }
 passage({fromCheckpoint:structuredClone(turtleMarks().arrival),counterplay:true,retries:0,
  skirmish:chooseHomes(mask,cut),
  inspect(s){
   const q=s.fight.drift;
   if(!q)return;
   if(!q.cords&&!q.axle&&!s.countdown)save('before',s);
   if(q.cords===mask&&!q.axle)save('loose',s);
   if(q.axle)save('cut',s);
   if(q.water>.3)save('wet',s);
  },
  sideTrip({s,walk,battle,command,roam,wait}){
   battle(driftId);save('won',s);
   walk(driftStory(s),.515);save('note',s);
   command('interact');
   assert.equal(s.panel?.title,'泊船单');
   out.letter=s.panel.text;
   command('accept');wait(28);save('posted',s);
   roam(mooringId);walk(trestleCrank(s),.5);save('quay',s);
   command('interact');out.reply=s.toast.msg;
   roam(driftId);walk(driftStory(s),.515);save('back',s);
  },collect:false});
 return out;
}
