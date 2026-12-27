import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside} from '../src/game/land.js';
import {islands} from '../src/game/ebb/delta.js';
import {riverWall,drownedMat} from '../src/game/ebb/dew-sill.js';
import {ebbEstuarySurface as water} from '../src/game/ebb/depth.js';
import {stain} from '../src/game/ebb/festival-joinery.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {buildDewSill} from '../src/game/ebb/spring-field-sill.js';

const o=islands.Dewfall,flat=springFields.find(f=>f.id==='DyeFlat');
function record(draw){
 const faces=[];
 draw({facet(points,c){
  faces.push({v:points.map(([x,h,z])=>[o.x+x,h,o.y+z]),c});
 }});
 return faces;
}
const ordinary=record(b=>{riverWall(o,b);drownedMat(b);});
const retained=record(b=>riverWall(o,b,true));
const spring=record(b=>buildDewSill(o,b));
const channel=spring.slice(retained.length);
const triangles=faces=>faces.reduce((n,f)=>n+f.v.length-2,0);

test('the open south bank replaces the rack and both rows of spikes without changing the old landing',()=>{
 const grate=stain('221d1d'),spikes=['576544','837440','423329'].map(stain);
 const atExit=({c,v})=>spikes.includes(c)&&v.every(([x,,z])=>x>267&&z> -91);
 assert.ok(ordinary.some(f=>f.c===grate));
 assert.ok(ordinary.filter(atExit).length>150);
 assert.ok(!spring.some(f=>f.c===grate||atExit(f)));
 assert.ok(triangles(spring)<triangles(ordinary));
 const untouched=faces=>faces.filter(f=>f.v.every(([,,z])=>z<o.y));
 assert.deepEqual(untouched(spring),untouched(ordinary));
 assert.deepEqual(record(b=>{riverWall(o,b,false);drownedMat(b);}),ordinary);
});

test('the rill has two shared banks and drains continuously into the estuary',()=>{
 const colours=['40727a','679795'].map(stain);
 const flow=channel.filter(f=>colours.includes(f.c));
 assert.ok(flow.length>=10);
 const has=(v,p)=>v.some(q=>p.every((x,i)=>x===q[i]));
 const edge=(a,b)=>channel.some(f=>!colours.includes(f.c)&&has(f.v,a)&&has(f.v,b));
 for(const [i,{v:[a,b,c,d]}] of flow.entries()){
  assert.ok(a[0]<b[0]&&d[0]<c[0]&&a[2]<d[2]);
  assert.ok(a[1]===b[1]&&c[1]===d[1]&&a[1]>d[1]);
  assert.ok(edge(a,d)&&edge(b,c));
  if(i)assert.deepEqual([a,b],[flow[i-1].v[3],flow[i-1].v[2]]);
 }
 assert.ok(flow[0].v[0][1]>water&&flow.at(-1).v[2][1]<water);
 assert.ok(flow[0].v[0][0]-flow.at(-1).v[3][0]>1.5);
});

test('the new ledges, buried timber and moss leave the dye yard, path and island clear',()=>{
 let samples=0,crest=-Infinity;
 for(const {v} of channel)for(let k=2;k<v.length;k++){
  const a=v[0],b=v[k-1],c=v[k];
  const [x,y,z]=b.map((n,i)=>n-a[i]),[u,h,w]=c.map((n,i)=>n-a[i]);
  assert.ok(Math.hypot(y*w-z*h,z*u-x*w,x*h-y*u)>1e-5);
  for(let i=0;i<=6;i++)for(let j=0;j<=6-i;j++){
   const X=a[0]+(x*i+u*j)/6,Y=a[1]+(y*i+h*j)/6,Z=a[2]+(z*i+w*j)/6;
   assert.ok(X>267&&X<272.5);
   const q=flat.sample(X,Z);
   if(Y>q.floor-.03)assert.ok(q.edge<-.2);
   if(Y>-.03)assert.ok(!inside(areas.Dewfall,{x:X,y:Z},-.12));
   crest=Math.max(crest,Y);
   samples++;
  }
 }
 assert.ok(samples>23000&&crest>.45&&crest<.85);
});
