import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {Crossing} from '../src/game/ebb/crossing.js';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {juryKey,juryRoom,juryLights,tribunalBeat} from '../src/game/ebb/jury-director.js';
import {touched} from '../src/game/ebb/paint.js';
import {areas,clear,direction,dist,inside,local,PI,cos,sin} from '../src/game/land.js';

const at=(s,t,sign)=>{for(let i=0;i<t;i++)s.step(sign?{x:cos(sign),y:sin(sign)}:{});};
const save=(name,p)=>{if(process.env.JURY_PROOF)writeFileSync(resolve(process.env.JURY_PROOF,name+'.json'),JSON.stringify(p));};
function restored(d){const j=new Crossing(d.state.seed,d,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');for(let n=0;n<600&&j.s.countdown;n++)j.step({});return j;}
test('a real second-phase verdict comes out of one surveyed lamp, not out of the target or both lamps',()=>{
 let proof=null,shadow=null;
 const q=passage({seed:214,order:[1],finish:false,collect:false,inspect(s){
   if(s.fight?.key!==juryKey)return;
   const z=s.fight.strokes?.find(x=>x.juryLamp!=null&&x.t>.12&&x.t<.37&&touched(x,s.p,0));
   if(!proof&&z){proof=checkpoint(s);shadow=z.id;}
 }});
 assert.ok(q.bouts.find(q=>q.id===juryRoom&&q.won));assert.ok(proof,'naturally fought to the visible lamp sweep');
 assert.ok(validCheckpoint(proof));save('122-live-lamp-in-wind',proof);
 const hold=restored(proof),move=restored(proof),z=hold.s.fight.strokes.find(x=>x.id===shadow);
 assert.equal(tribunalBeat(hold.s).lamp,z.juryLamp);
 assert.equal(hold.s.enemies[0].phase,2);
 const source=local(juryRoom,juryLights[z.juryLamp]);
 assert.ok(Math.abs(dist(source,z)-1.49)<.001);
 assert.ok(hold.s.fight.strokes.filter(x=>x.juryLamp!=null).length===1);
 const side=[1,-1].map(k=>z.a+k*PI/2).find(a=>{
   const pos=i=>({x:move.s.p.x+cos(a)*i,y:move.s.p.y+sin(a)*i});
   return inside(areas[juryRoom],pos(2.41),.43)&&clear(pos(1.1),.4,juryRoom)&&clear(pos(2.23),.4,juryRoom);
 });
 assert.ok(side!=null);
 const hp=hold.s.p.hp,loss=hold.s.fight.hurt;at(move,76,side);at(move,113);
 at(hold,189);
 assert.ok(hold.s.fight?.hurt>loss||hold.s.p.hp<hp,'standing on the real covered footprint has consequence');
 assert.ok(move.s.p.hp>hold.s.p.hp,'actual movement matters');
 assert.ok(validCheckpoint(checkpoint(move.s)));
});
