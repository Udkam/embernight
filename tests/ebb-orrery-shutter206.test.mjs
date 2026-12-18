import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {shutterPlan,shutterHit,shutterOutline,skyShutter} from '../src/game/ebb/orrery-shutter.js';
import {areas,dist} from '../src/game/land.js';

const start=q=>{
 const j=new Crossing(214,q,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let n=0;n<500&&j.s.countdown;n++)j.step({});
 return j;
};
const move=(j,to)=>{
 const p=j.s.p,dx=to.x-p.x,dy=to.y-p.y,d=Math.hypot(dx,dy);
 j.step(d>.19?{x:dx/d,y:dy/d}:{});
};

test('a naturally selected new-phase iris has two ordinary exits; its visible outline is the actual contact limit',()=>{
 const r=passage({seed:214,order:[5],slots:[0,1,2,3,5],collect:false,finish:false,stop:'Epicycle-won',snap:['Epicycle-world']});
 const q=r.images.find(v=>v[0]==='Epicycle-world')?.[1],field=areas.Epicycle;
 assert.ok(q&&r.bouts.some(z=>z.id==='Epicycle'&&z.won));
 const j=start(q),s=j.s;
 for(let n=0;n<2500&&!s.death&&!s.fight?.strokes?.some(t=>t.kind===skyShutter);n++){
   if(s.p.hp<52&&s.p.flasks&&n%61===0)j.press('heal');
   move(j,{x:field.x-10,y:field.y-6});
 }
 const z=s.fight?.strokes?.find(t=>t.kind===skyShutter),plan=shutterPlan(s,s.enemies[0],s.p);
 assert.ok(z&&plan);
 assert.equal(s.fight.strokes.filter(q=>q.power>0&&!q.hit&&q.life>q.t+.21).length,1);
 assert.ok(shutterHit(z,s.p));
 assert.ok(!shutterHit(z,plan.shadow)&&!shutterHit(z,plan.outer));
 assert.ok(dist(z,plan.shadow)<z.r-.3&&dist(z,plan.outer)>z.r);
 const silhouette=shutterOutline(z);
 assert.ok(silhouette.length>=68&&silhouette.some(p=>dist(z,p)<z.r-1));
 for(const p of silhouette){
   const inner={x:z.x+(p.x-z.x)*.997,y:z.y+(p.y-z.y)*.997};
   const outer={x:z.x+(p.x-z.x)*1.003,y:z.y+(p.y-z.y)*1.003};
   assert.ok(shutterHit(z,inner)&&!shutterHit(z,outer));
 }
 const active=checkpoint(s);assert.ok(validCheckpoint(active));
 const damaged=structuredClone(s);damaged.fight.strokes.find(x=>x.kind===skyShutter).power++;
 assert.ok(!validCheckpoint(checkpoint(damaged)));
 for(const route of [null,plan.shadow,plan.outer]){
  const t=start(active),hp=t.s.p.hp;
  for(let n=0;n<178;n++){
   if(route)move(t,route);else t.step({});
  }
  assert.equal(t.s.p.hp,route?hp:hp-16);
  assert.ok(!t.s.fight?.strokes?.some(q=>q.kind===skyShutter));
 }
});
