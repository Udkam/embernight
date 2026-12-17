import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {gutterCenter,gutterEnds,gutterWidth} from '../src/game/ebb/boss-verb-stages.js';
import {touched} from '../src/game/ebb/paint.js';
import {passage} from './ebb-pilot.mjs';
import {areas,ahead,clear,PI,dist} from '../src/game/land.js';

const ret={seed:214,order:[3],slots:[0,1,2,3,4,5],collect:false,finish:false,snap:['Simmer-start','Simmer-world'],
 sideTrip({battle}){battle('Wither');battle('Simmer');}};
const start=(doc)=>{
 const j=new Crossing(214,doc,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let n=0;n<600&&j.s.countdown;n++)j.step({});
 return j;
};
const go=(s,q)=>{
 const dx=q.x-s.p.x,dy=q.y-s.p.y,d=Math.hypot(dx,dy);return d>.44?{x:dx/d,y:dy/d}:{};
};
const spot=(z,u,v=0)=>ahead(ahead(z,z.a,u),z.a+PI*.5,v);
const tea=j=>j.s.fight?.strokes?.find(q=>q.shape==='teaGutter'&&!q.cut);
test('natural Simmer pressure spills from the warm trough, then its source drains before the far lip',()=>{
 const v=passage(ret);assert.ok(v.bouts.some(q=>q.id==='Simmer'&&q.won));
 const old=v.images.find(q=>q[0]==='Simmer-world')[1],centre=areas.Simmer;
 let picked;
 for(const off of [[0,-6],[-4,-6],[5,-4],[-5,-4],[8,-4],[-8,-4],[4,5],[7,4],[4,-8],[0,8]]){
  const a=start(old),s=a.s;
  for(let i=0;i<1840&&s.fight&&!s.death;i++){
   if(s.p.flasks&&s.p.hp<69&&i%71===0)a.press('heal');
   a.step(go(s,{x:centre.x+off[0],y:centre.y+off[1]}));
   const z=tea(a);
   if(!z||z.t>.054||s.p.hp<50||s.shots.some(q=>!q.ally))continue;
   const cp=checkpoint(s);assert.ok(validCheckpoint(cp));
   const still=start(cp),step=start(cp);
   const out=[-1,1].map(k=>ahead(s.p,z.a+k*PI*.5,3.04)).find(p=>clear(p,.49,'Simmer'));
   if(!out)continue;
   for(let n=0;n<251;n++){still.step({});step.step(go(step.s,out));}
   if(s.p.hp-14===still.s.p.hp&&step.s.p.hp===s.p.hp&&!still.s.shots.some(q=>!q.ally)){picked={cp,z,out};break;}
  }
  if(picked)break;
 }
 assert.ok(picked,'a natural quiet tell, with true hit and ordinary stepped dodge');
 const {cp,z,out}=picked;
 assert.ok(dist(z,cp.state.enemies[0])<1.1,'warm brine starts at spout');
 assert.deepEqual(gutterEnds({...z,t:z.wind-.1}),[0,0]);
 assert.ok(!touched({...z,t:z.wind+.12},spot(z,z.reach*.7,gutterCenter(z,z.reach*.7)),0));
 const wet={...z,t:z.wind+.48},drain={...z,t:z.wind+.88};
 assert.ok(touched(wet,spot(z,z.reach*.71,gutterCenter(z,z.reach*.71)),0));
 assert.ok(!touched(wet,spot(z,z.reach*.71,gutterCenter(z,z.reach*.71)+gutterWidth(z,z.reach*.71)+.2),0));
 assert.ok(!touched(drain,spot(z,z.reach*.34,gutterCenter(z,z.reach*.34)),0));
 assert.ok(touched(drain,spot(z,z.reach*.82,gutterCenter(z,z.reach*.82)),0));
 if(process.env.EMBER_TEA_QA){
  writeFileSync(process.env.EMBER_TEA_QA+'/142-simmer-natural.json',JSON.stringify(cp));
  writeFileSync(process.env.EMBER_TEA_QA+'/142-simmer-geometry.json',JSON.stringify({out,z,hero:{x:cp.state.p.x,y:cp.state.p.y,hp:cp.state.p.hp}}));
 }
});