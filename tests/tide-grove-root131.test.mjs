import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {groveBank,buildRootOverlook} from '../src/game/tide/grove-bank.js';
import {section,townFoot} from '../src/game/tide/town-layout.js';
import {tideLand,inside,areas} from '../src/game/land.js';
import {signals} from '../src/game/tide/story.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
const save=(n,s)=>{const q=checkpoint(s);assert.ok(validCheckpoint(q));if(process.env.GROVE_PROOF)writeFileSync(resolve(process.env.GROVE_PROOF,n+'.json'),JSON.stringify(q));return q;};
test('a genuine earlier Grove play can ring the original mute bell from behind and walk a real raised outer loop',()=>{
 const r=voyage({journey:Crossing,route:'turn',letter:true,chime:false,stop:'orchard'});
 if(r.error)throw r.error;
 const j=r.j,s=j.s;
 assert.equal(s.id,'Grove');
 assert.equal(s.tide.ledger.tow,'won');
 assert.equal(s.tide.ledger.shoal,'won');
 assert.ok(!s.tide.chime);
 save('131-old-forest-after-tow',s);
 const centre=groveBank.points;
 const walk=(x,y,tol=.36)=>{
  for(let i=0;i<1240;i++){
   const px=s.p.x,py=s.p.y,f=s.p.floor,dx=x-px,dy=y-py,z=Math.hypot(dx,dy);
   if(z<tol)return;
   if(s.panel||s.fight)assert.fail(JSON.stringify([s.id,s.fight?.key,s.panel?.title,px,py]));
   j.step({x:dx/z,y:dy/z});
   if(i>0)assert.ok(Math.abs(s.p.floor-f)<.102,'seam never jumps '+JSON.stringify([s.p.x,s.p.y,f,s.p.floor]));
  }
  assert.fail('walk blocked '+JSON.stringify([x,y,s.id,s.p.x,s.p.y,s.p.floor]));
 };
 walk(-44.72,23.08);
 walk(-46.72,23.05);
 for(const [i,[x,y]] of centre.entries()){
  walk(x,y);
  assert.equal(s.id,'Grove');
  if(i===4){
   assert.ok(s.p.floor>1.16&&!inside(areas.Grove,s.p,.02));
   const image=save('131-root-crest-save',s);const j2=new Crossing(image.state.seed,image,{},{});j2.resume();
   assert.ok(Math.abs(s.p.floor-j2.s.p.floor)<.018&&Math.hypot(s.p.x-j2.s.p.x,s.p.y-j2.s.p.y)<.01);
  }
 }
 assert.equal(s.p.floor,0);
 // Return the other way to the same old bell. Rest/cash protocols are
 // identical; neither entering the root bank nor stepping down grants it.
 for(const [x,y] of centre.toReversed())walk(x,y);
 walk(-46.42,24.11);
 assert.equal(signals(s)?.id,'chime');
 j.press('interact');j.step({});
 assert.ok(s.tide.chime);
 save('131-bell-still-the-original',s);
});
test('no old combat floor or actual supporting new turf is cut by the rock or cedar cap',()=>{
 const faces=[];
 buildRootOverlook({facet(q){faces.push(q);}},(x,y)=>section(groveBank,x,y));
 assert.ok(faces.length>75);
 for(const f of faces)for(let j=1;j<f.length-1;j++)for(let a=0;a<=10;a++)for(let b=0;b<=10-a;b++){
  const u=a/10,v=b/10,P=d=>f[0][d]*(1-u-v)+f[j][d]*u+f[j+1][d]*v;
  const x=P(0),h=P(1),y=P(2),q=section(groveBank,x,y);
  if(h<q.floor+.14||h>q.floor+2.25)continue;
  assert.ok(q.edge<.048&&!inside(areas.Grove,{x,y},.04),JSON.stringify([x,h,y,q.edge]));
 }
 for(const [x,y,h] of groveBank.points){
  const n=townFoot({x,y,floor:h,groveRoot:true},.42);assert.ok(n?.way.id===groveBank.id);
  if(h>.6)assert.equal(townFoot({x,y,floor:0,groveRoot:false},.44),null,'workaround is unavailable before the old gate');
 }
});
