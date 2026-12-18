import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead,PI} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {telegraph} from '../src/game/opposition.js';
import {paintBossVerb} from '../src/game/ebb/boss-verb-set.js';
import {whaleStart} from './whale-pressure-replay.mjs';
import {crosswash,washPlan,washEnds,washTouch,washWidth,washTime,validWash} from '../src/game/ebb/whale-crosswash.js';

const old=()=>whaleStart('bare-2-ready');
function stage(j,mode=true){
 const s=j.s,e=s.enemies.find(e=>e.model==='BrassWhale');
 s.fight.strokes=[];s.fight.special=4.7;s.enemies=[e];s.shots=[];s.fields=[];
 Object.assign(e,{x:231,y:140,hp:1200,phase:2,gather:0,phaseTime:0});
 Object.assign(s.p,{x:239,y:140,hp:90,shield:0,blink:0,guard:0,swim:0});
 if(mode)s.fight.signatureVerbs=1;else delete s.fight.signatureVerbs;
 telegraph(s,e,'bubbles');
 return [s,e,s.fight.strokes.find(z=>z.kind===crosswash)];
}
test('whale releases one paint-aligned pressure ridge with round-trippable midattack and retains the old fan',()=>{
 const j=old(),[s,e,z]=stage(j);
 assert.ok(z&&validWash(z)&&validCheckpoint(checkpoint(s)));
 assert.ok(e.attack.left>=1.0);
 assert.equal(washTouch(z,4,0,.1),false);
 z.t=z.wind+washTime*.43;
 const [lo,hi]=washEnds(z),u=(lo+hi)/2;
 assert.equal(washTouch(z,u,washWidth(u)-.1,0),true);
 assert.equal(washTouch(z,u,washWidth(u)+.1,0),false);
 assert.equal(washTouch(z,lo-.3,0,.1),false);
 assert.equal(washTouch(z,hi+.3,0,.1),false);
 const forged=structuredClone(s);forged.fight.strokes[0].reach+=.01;
 assert.equal(validCheckpoint(checkpoint(forged)),false);
 assert.equal(stage(old(),false)[2],undefined);
});
test('standing deliberately takes one wash; ordinary sideways movement preserves health',()=>{
 for(const side of [0,-1,1]){
  const j=old(),[s,e,z]=stage(j);
  const q=ahead(s.p,side*PI/2,2.18),health=s.p.hp;
  for(let i=0;i<250;i++){
   const d=Math.hypot(q.x-s.p.x,q.y-s.p.y);
   j.step(side&&d>.13?{x:(q.x-s.p.x)/d,y:(q.y-s.p.y)/d}:{});
  }
  assert.equal(s.p.hp,health-(side?0:15),''+side);
 }
 const [s,e]=stage(old());
 assert.equal(washPlan(s,e,s.p),null,'no second pressure sheet on top of an existing one');
 assert.equal(washPlan({fight:{}},{x:222,y:137,r:1.5},{x:220,y:144}),null,'blocked bank');
});

test('the wave warning keeps the actual full outline with light ground wash in both motion settings',()=>{
 const [, ,z]=stage(old());
 const trace=(ready,reduced)=>{
  const calls=[];
  assert.equal(paintBossVerb({shape(...a){calls.push(a);}},z,null,({x,y},h)=>[x,y,h],.53,ready,reduced),true);
  return calls;
 };
 for(const reduced of [false,true]){
  const mark=trace(false,reduced),contour=mark[0][0];
  assert(parseInt(mark[0][1].slice(-2),16)<=0x31,'do not cover the actor with the forecast fill');
  assert.equal(contour.length,26);
  const u=Math.cos(z.a),v=Math.sin(z.a);
  const local=([x,y])=>[(x-z.x)*u+(y-z.y)*v,(y-z.y)*u-(x-z.x)*v];
  for(const [x,y] of contour.map(local))assert(Math.abs(Math.abs(y)-washWidth(x))<.000001);
  z.t=z.wind+washTime*.46;
  const actual=trace(true,reduced),[left,right]=washEnds(z);
  for(const [x] of actual[0][0].map(local))assert(x>=left-.000001&&x<=right+.000001);
 }
});
