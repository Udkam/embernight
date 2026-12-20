import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {guideOffer,routeMarker} from '../src/game/ebb/river-map.js';
import {nearby,guidance} from '../src/game/libretto.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {teaReplay} from './ebb-tea-excursion.mjs';

const base=process.env.EAVES_FIXTURE||'.git/qa-v216-inputs';
test('only a visible and directly approachable letter can borrow the exit label',()=>{
 const origin={x:0,y:0},end={x:10,y:-4};
 const g={local:true,signal:'letter',line:[end]};
 const project=(p,z=0)=>({x:520+p.x*39,y:397+p.y*27-z*29});
 for(const w of [1280,754]){
  const mark=routeMarker(origin,g,project,{w,h:720},612);
  if(w>1000){
   assert.ok(mark.seal);assert.equal(mark.q,end);
   assert.equal(mark.x,project(end).x);assert.equal(mark.y,project(end,1.04).y);
  }else{
   assert.ok(mark&&!mark.seal&&!mark.showLabel);
   assert.ok(mark.x<w);
  }
 }
 const around=routeMarker(origin,{...g,line:[{x:0,y:-6},end]},project,{w:1280,h:720},612);
 assert.ok(around&&!around.seal&&!around.showLabel);
 assert.equal(around.x,project(origin).x);
 assert.ok(around.y<project(origin).y);
});
test('a close prompt owns its position even when a tighter second interaction is closer',()=>{
 const at={id:'challenge',pos:{x:2.7,y:1}},far={id:'letter',pos:{x:2.13,y:1}};
 const s={id:'Simmer'};
 assert.equal(guideOffer(s,null,at,far),at);
 assert.equal(guideOffer(s,null,null,far),far);
 assert.equal(guideOffer(s,{signal:'letter',line:[{},far.pos]},null,far),null);
 assert.equal(guideOffer(s,{signal:'letter',line:[far.pos]},null,far),far);
 assert.equal(guideOffer(s,{signal:'letter',line:[{},far.pos]},far,at),far);
 assert.equal(guideOffer(s,null,null,{id:'recall'}).id,'recall');
});
test('the locked well yields to the open slope, the winning well yields to the actual letter',
 {skip:!existsSync(resolve(base,'240-new-real-axle-Simmer-arrival.json'))},()=>{
 const {tape,marks,source,seed}=teaReplay('winter');
 const j=new Crossing(seed,JSON.parse(readFileSync(resolve(base,source),'utf8')),{},{});
 j.resume();
 let index=0,locked=false,near=false,open=false,won=false;
 for(const row of tape){
  if(typeof row==='string')j.press(row);
  else{
   const [n,x,y,m]=row;
   for(let i=0;i<n;i++)j.step({x,y,light:!!(m&1),heavy:!!(m&2),guard:!!(m&4)});
  }
  index++;
  const s=j.s;
  s.notes.length=0;
  if(s.id!=='Simmer'||s.fight)continue;
  const g=guidance(s),direct=nearby(s),far=nearby(s,true),offer=guideOffer(s,g,direct,far);
  if(index===marks.locked){
   assert.equal(g.goal,'Wither');assert.equal(far.id,'challenge');
   assert.equal(offer,null);locked=true;
  }
  if(index<marks.wellNorth&&direct?.id==='challenge'){
   assert.equal(offer,direct);assert.match(offer.action,/茶篓埠/);near=true;
  }
  if(index===marks['Simmer-knock']){
   assert.equal(offer,direct);assert.equal(offer.action,'叩门');open=true;
  }
  if(index===marks.steamOff){
   assert.equal(g.signal,'letter');assert.equal(far.id,'recall');assert.equal(offer,null);
   assert.ok(g.local&&g.line.length);
   won=true;break;
  }
 }
 assert.ok(locked&&near&&open&&won);
});
