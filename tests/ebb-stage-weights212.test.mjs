import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {stageWeight,weightBeat,weightHold,weightPlan,paintWeight} from '../src/game/ebb/stage-weights.js';
import {ahead,areas,dist,PI} from '../src/game/land.js';
import {touched} from '../src/game/ebb/paint.js';

const start=q=>{
 const j=new Crossing(214,q,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 for(let n=0;n<500&&j.s.countdown;n++)j.step({});
 return j;
};
const go=(j,p)=>{
 const dx=p.x-j.s.p.x,dy=p.y-j.s.p.y,d=Math.hypot(dx,dy);
 j.step(d>.19?{x:dx/d,y:dy/d}:{});
};
const current=s=>s.fight?.strokes?.filter(z=>z.kind===stageWeight)||[];

test('naturally selected second-phase counterweights reserve two exact silhouettes and two walking exits',()=>{
 const r=passage({seed:214,order:[1],slots:[0,1,2,3,4,5],collect:false,finish:false,stop:'Apron-won',snap:['Apron-world']});
 const q=r.images.find(v=>v[0]==='Apron-world')?.[1],o=areas.Apron;
 assert.ok(q&&r.bouts.some(z=>z.id==='Apron'&&z.won));
 const j=start(q);
 for(let n=0;n<3000&&!j.s.death&&!current(j.s).length;n++){
  if(j.s.p.hp<55&&j.s.p.flasks&&n%61===0)j.press('heal');
  go(j,{x:o.x,y:o.y+6});
 }
 const [a,b]=current(j.s),owner=j.s.enemies[0];
 assert.ok(a&&b);
 assert.equal(owner.attack.id,'silkRain');assert.equal(owner.phase,2);
 assert.ok(owner.attack.recovery>=weightBeat+weightHold+.74);
 assert.ok(Math.abs(b.wind-a.wind-weightBeat)<1e-8);
 assert.ok(touched(a,j.s.p,0)&&!touched(b,j.s.p,0));
 assert.ok(!weightPlan(j.s,owner,j.s.p),'no curtains or further weights can combine while primed');
 assert.ok(!touched(a,ahead(a,a.a,a.reach+.01),0));
 assert.ok(touched(a,ahead(a,a.a,a.reach-.01),0));
 assert.ok(!touched(b,ahead(b,b.a+PI/2,b.r+.01),0));
 assert.ok(touched(b,ahead(b,b.a+PI/2,b.r-.01),0));
 const saved=checkpoint(j.s);assert.ok(validCheckpoint(saved));
 const forged=structuredClone(j.s);current(forged)[1].reach+=.2;
 assert.ok(!validCheckpoint(checkpoint(forged)));
 const side=ahead(a,a.a-a.weightSide*PI/2,2.36),rear=ahead(a,a.a+PI,2.34);
 for(const [p,damage] of [[null,15],[side,0],[rear,0],[b,13]]){
  const t=start(saved),hp=t.s.p.hp;
  for(let n=0;n<270;n++)p?go(t,p):t.step({});
  assert.equal(t.s.p.hp,hp-damage);
  for(let n=0;n<40&&current(t.s).some(z=>z.verbBeat===a.verbBeat);n++)p?go(t,p):t.step({});
  assert.ok(!current(t.s).some(z=>z.verbBeat===a.verbBeat));
 }
 const old=start(structuredClone(q));delete old.s.fight.signatureVerbs;
 for(let n=0;n<1000&&!old.s.death;n++)go(old,{x:o.x,y:o.y+6});
 assert.ok(!current(old.s).length);
});
test('the displayed weight mark uses the very same half extents as damage in normal and reduced mode',()=>{
 for(const ro of [true,false]){
  const paths=[],d={shape:q=>paths.push(q),segment(){},diamond(){}},mark={r:1.389,reach:1.396,verbStep:1};
  paintWeight(d,mark,(x,y)=>[x,y],.78,false,ro);
  assert.deepEqual(paths[0],[[-mark.reach,-mark.r],[mark.reach,-mark.r],[mark.reach,mark.r],[-mark.reach,mark.r]]);
 }
});
