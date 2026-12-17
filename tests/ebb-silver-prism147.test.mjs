import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {prismKind,prismSeats} from '../src/game/ebb/silver-prism.js';
import {touched} from '../src/game/ebb/paint.js';
import {areas,ahead,dist,direction,PI,wrap} from '../src/game/land.js';

const opts={seed:214,order:[1],rim:true,slots:[0,1,2,3,4,5],collect:false,finish:false,
 stop:'Manyfaces-won',snap:['Manyfaces-world','Manyfaces-start']};
const get=j=>j.s.fight?.strokes?.find(q=>q.kind===prismKind&&!q.cut);
function start(cp){
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let i=0;i<500&&j.s.countdown;i++)j.step({});
 return j;
}
function toward(j,d){
 const p=j.s.p,x=d.x-p.x,y=d.y-p.y,l=Math.hypot(x,y);
 j.step(l>.34?{x:x/l,y:y/l}:{});
}
test('the mirror fires only the real reflected ray from an existing obelisk, not the incident cue',()=>{
 const v=passage(opts);assert.ok(v.bouts.some(q=>q.id==='Manyfaces'&&q.won));
 const cp=v.images.find(q=>q[0]==='Manyfaces-world')[1],o=areas.Manyfaces;
 let proof;
 for(const [x,y] of [[0,-6],[0,6],[5,4],[5,-2],[-7,4],[-7,-4],[8,6],[-8,-5],[3,-7],[-6,5],[0,3],[9,-2],[3,8],[-9,8]]){
  const j=start(cp),s=j.s;
  for(let i=0;i<2590&&s.fight&&!s.death;i++){
   if(s.p.hp<70&&s.p.flasks&&!s.p.healCD)j.press('heal');
   toward(j,{x:o.x+x,y:o.y+y});
   const z=get(j);
   if(!z||z.t>.051||s.p.hp<15||s.shots.some(q=>!q.ally))continue;
   const doc=checkpoint(s);assert.ok(validCheckpoint(doc));
   const sit=start(doc);
   for(let k=0;k<205;k++)sit.step({});
   if(sit.s.p.hp!==s.p.hp-14)continue;
   for(const side of [-1,1]){
    const alt=start(doc),safe=ahead(s.p,z.a+PI*.5*side,2.54);
    for(let k=0;k<205;k++)toward(alt,safe);
    if(alt.s.p.hp===s.p.hp){proof={doc,z,safe,hp:s.p.hp};break;}
   }
   if(proof)break;
  }
  if(proof)break;
 }
 assert.ok(proof,'naturally selected staged beam yields a stand hit and real feet exit');
 const {z,safe,hp,doc}=proof;
 const prism=prismSeats()[z.prismSeat],source={x:z.sourceX,y:z.sourceY},inc=direction(z,source);
 assert.ok(Math.abs(dist(prism,z)-prism.r-.192)<.017);
 assert.ok(Math.abs(wrap(z.prismFace-inc)+wrap(z.prismFace-z.a))<.04,'physical angular bisector');
 assert.ok(!touched(z,ahead(z,inc,dist(z,source)*.52),0),'incident dotted line is not a strike');
 if(process.env.EMBER_PRISM_QA){
  writeFileSync(process.env.EMBER_PRISM_QA+'/147-mirror-natural.json',JSON.stringify(doc));
  writeFileSync(process.env.EMBER_PRISM_QA+'/147-mirror-geometry.json',JSON.stringify({z,safe,hp,p:{x:doc.state.p.x,y:doc.state.p.y}}));
 }
});