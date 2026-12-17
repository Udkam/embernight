import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {voyage} from './tidal-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {roads,tideLand} from '../src/game/land.js';
import {townFoot,section} from '../src/game/tide/town-layout.js';
import {beastCrossing,buildBeastShoulder} from '../src/game/tide/beast-apron.js';
const old=roads.find(q=>q.id===10);
const save=(n,s)=>{const p=checkpoint(s);assert.ok(validCheckpoint(p));if(process.env.BEAST_PROOF)writeFileSync(resolve(process.env.BEAST_PROOF,n+'.json'),JSON.stringify(p));return p;};
test('the old north bridge position remains compatible; an actual eastern earthen shelf adds a shoulder, not a new room',()=>{
 for(const q of [old.from,old.center,old.to]){
  const p={...q,floor:0};assert.ok(tideLand.support(p,.42,p));assert.equal(p.floor,0);
 }
 const art=[],sample=(x,y)=>section(beastCrossing,x,y);
 buildBeastShoulder({facet(f){art.push(f);}},sample);assert.ok(art.length>=9);
 for(const f of art)for(let n=1;n<f.length-1;n++)for(let i=0;i<=12;i++)for(let j=0;j<=12-i;j++){
  const a=i/12,b=j/12,p=k=>f[0][k]*(1-a-b)+f[n][k]*a+f[n+1][k]*b;
  const q=sample(p(0),p(2));if(p(1)>q.floor+.12)assert.ok(q.edge<.06,JSON.stringify([p(0),p(2),p(1)]));
 }
 const shelf={x:-34.96,y:3.57,floor:.57};
 assert.ok(Math.abs((shelf.x-old.center.x)*old.v-(shelf.y-old.center.y)*old.u)>old.width*.5);
 assert.ok(townFoot(shelf,.41));
});
test('authentic Grove and Hunt movement keeps the main old spine and can use, save, and leave the raised flank',()=>{
 const r=voyage({journey:Crossing,route:'turn',letter:true,chime:true,stop:'orchard'});if(r.error)throw r.error;
 const j=r.j,s=j.s,walk=(x,y,tol=.33)=>{
  for(let n=0;n<1180;n++){
   const p=s.p,a=x-p.x,d=y-p.y,len=Math.hypot(a,d),floor=p.floor;
   if(len<tol)return;
   assert.ok(!s.panel&&!s.fight,JSON.stringify([x,y,s.id,p.x,p.y,s.fight?.key]));
   j.step({x:a/len,y:d/len});
   assert.ok(Math.abs(s.p.floor-floor)<.113,JSON.stringify([s.p.x,s.p.y,floor,s.p.floor]));
  }
  assert.fail('leg did not land '+JSON.stringify([x,y,s.id,s.p.x,s.p.y,s.p.floor]));
 };
 save('132-Grove-official-chime-won',s);
 walk(-37.91,8.83);walk(-38.4,7);walk(-39.2,3);assert.equal(s.p.floor,0);save('132-old-main-neck-mid',s);
 walk(-37.32,3.31);walk(-34.76,3.18,.155);
 assert.equal(s.id,'Grove');assert.ok(s.p.floor>.61);const p=save('132-high-root-sill',s);
 const q=new Crossing(s.seed,p,{},{});q.resume();assert.ok(Math.abs(q.s.p.floor-s.p.floor)<.022);
 walk(-36.91,1.23);walk(-39.68,.87);walk(-40.46,-3.42);
 assert.equal(s.id,'Hunt');assert.equal(s.p.floor,0);save('132-beast-threshold',s);
 walk(-39.2,3);walk(-38.4,7);walk(-37.96,8.9);
 assert.equal(s.id,'Grove');assert.equal(s.p.floor,0);
});
