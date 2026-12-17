import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ahead,dist,PI} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {reedVoice,reedScore,reedFront,reedHits,reedTravel,validReed} from '../src/game/ebb/carillon-reeds.js';
import {Crossing} from '../src/game/ebb/crossing.js';

const fixture=process.env.EAVES_FIXTURE;
test('a naturally armed Carillon repays the same physical cut in the opposite direction on a separate readable beat',{skip:!fixture},()=>{
 const cp=JSON.parse(readFileSync(fixture+'/151-second-note.json','utf8'));
 assert.ok(validCheckpoint(cp));
 const s=cp.state,z=s.fight.strokes.filter(q=>q.kind===reedVoice);
 const e=s.enemies.find(x=>x.boss);
 assert.equal(z.length,2);
 assert.equal(z[0].reedSeat,z[1].reedSeat);
 assert.equal(z[0].reach,z[1].reach);
 assert.equal(dist(z[0],z[1]),0);
 assert.ok(z[1].wind>z[0].life+.16);
 assert.ok(z.every(validReed));
 const [a,b]=z.map(q=>({...q,t:q.wind+.012}));
 assert.ok(reedFront(a)[0]<.13&&reedFront(b)[1]===b.reach);
 assert.ok(reedHits(a,.2,0,.08)&&!reedHits(b,.2,0,.08));
 assert.ok(!reedHits(a,a.reach-.2,0,.08)&&reedHits(b,b.reach-.2,0,.08));
 assert.ok(!reedHits(a,.2,a.r+.3,.08));
 assert.equal(reedScore(s,e,{x:-160,y:-900}),null);
 for(const mode of ['wait','side','repair']){
  const j=new Crossing(s.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
  while(j.s.countdown)j.step({});
  const old=j.s.p.hp;
  const dest=ahead(s.p,z[0].a+PI*.5,3.83);
  for(let f=0;f<177;f++){
   const p=j.s.p,u=dist(dest,p);
   if(mode==='repair'&&f===30)assert.ok(validCheckpoint(checkpoint(j.s)));
   j.step(mode==='side'&&u>.19?{x:(dest.x-p.x)/u,y:(dest.y-p.y)/u}:{});
  }
  if(mode==='side')assert.equal(old,j.s.p.hp,'ordinary sidestep');
  else assert.ok(j.s.p.hp<old,'standing in the articulated strip takes damage');
 }
});
