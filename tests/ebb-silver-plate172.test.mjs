import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dist} from '../src/game/land.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {insidePlate,plateTrace,plateLead,silverPlate,platePower} from '../src/game/ebb/silver-plate.js';
const proofs=process.env.EAVES_FIXTURE;
const load=k=>JSON.parse(readFileSync(proofs+'/'+k+'.json'));
function enter(cp){
 assert(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 return j;
}

test('a hexagonal film records displacement only over the short physical exposure',()=>{
 assert(insidePlate(0,2.41));assert(insidePlate(3.17,.01));assert(!insidePlate(3.17,2.4));
 const z={wind:1.17,t:.795};
 plateTrace(z,{x:2,y:3});assert.equal(z.pose,undefined);
 z.t=z.wind-plateLead+.01;plateTrace(z,{x:4,y:3});assert.equal(z.shade,false);
 z.t=1.10;plateTrace(z,{x:4.28,y:3});assert.equal(z.shade,false);
 z.t=1.17;plateTrace(z,{x:4.40,y:3});assert.equal(z.shade,true);
 z.t=1.20;plateTrace(z,{x:4,y:3});assert.equal(z.shade,true,'after shutter the plate is fixed');
});

test('natural old route supplies a saved plate; standing, moving late, leaving early and old combat differ',{skip:!proofs},()=>{
 const cp=load('172-actual-silver-arm');
 for(const what of ['still','late','outside','settle']){
  const j=enter(cp),s=j.s,z=s.fight.strokes.find(z=>z.shape===silverPlate),base=s.p.hp;
  let mid=null;
  for(let i=0;i<159;i++){
   const input=what==='late'&&z.t>z.wind-.279&&z.t<z.wind-.11||
     what==='outside'&&z.t<.555||what==='settle'&&z.t<.217?{x:-1,y:0}:{};
   j.step(input);
   if(what==='late'&&!mid&&z.t>z.wind-.068&&z.t<z.wind){mid=checkpoint(s);}
  }
  assert.equal(s.p.hp,base-(what==='late'?platePower:0),what);
  assert.equal(z.hit,what==='late');
  if(mid){const k=enter(mid);const hp=k.s.p.hp;for(let i=0;i<44;i++)k.step({});assert.equal(k.s.p.hp,hp-platePower,'saved displacement remains real through countdown and still triggers once');}
 }
 const answer=enter(cp),state=answer.s,target=state.enemies[0],hp=target.hp;
 for(let i=0;i<169;i++)answer.step({});
 for(let i=0;i<220&&target.hp===hp;i++){
  const p=state.p,n=dist(p,target);
  answer.step(n>2.2?{x:(target.x-p.x)/n,y:(target.y-p.y)/n}:{light:true});
 }
 assert.ok(target.hp<hp,'ordinary approach and cut after deliberately waiting out the plate');
 const j=enter(load('50-natural-shutter'));assert.equal(j.s.fight.signatureVerbs,undefined);
 for(let i=0;i<155;i++)j.step({});
 assert.ok(!j.s.fight?.strokes.some(z=>z.kind===silverPlate));
});
