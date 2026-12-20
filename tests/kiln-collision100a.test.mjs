import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {areas,inside,tideLand} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {kilnDraftGate} from '../src/game/ebb/kiln-spine.js';
import {mountKilnWay} from '../src/game/ebb/kiln-way-set.js';

const ways=[crossings.BiscuitToFlue,crossings.FlueToVitrify],rooms=['Biscuit','Flue','Vitrify'].map(id=>areas[id]);
import {clearanceMesh} from './surface-clearance.mjs';
test('the same mesh that is drawn has ground but no intersecting scenery under the first kiln ridge and along every surveyed return',()=>{
 const skin=clearanceMesh();
 const light={material:()=>({uniforms:{fade:{value:1},bakedClay:{value:0}}})};
 const parts=new Proxy({},{get:()=>new Group()});
 // The vertical sides of the drying shelf never contribute a floor
 // sample. Validate them before the slope filter can hide broken walls.
 let cheeks=0;
 const batch=()=>({bake:()=>new Group(),facet(face,colour,up){
  for(const v of face)assert.ok(v.length===3&&v.every(Number.isFinite),'invalid kiln vertex '+JSON.stringify(v));
  if(!up&&face.some(([x,,z])=>x>387&&x<392&&z>51.4&&z<53.4))cheeks++;
  skin.facet(face,colour,up);
 }});
 for(const w of ways)mountKilnWay(w,batch,light,parts);
 assert.ok(cheeks>=16,'missing vertical faces of the clay trays and shelf');
 // The drying canopy and bank-supported table both survive trimming;
 // otherwise good clearance could simply mean the work face was removed.
 const drying=skin.heights(389.51,52.4);
 assert.ok(drying.some(z=>Math.abs(z-.105)<.012),JSON.stringify(drying));
 assert.ok(drying.some(z=>z>1.34&&z<1.66),JSON.stringify(drying));
 let checked=0;
 function prove(x,y,floor){
  if(rooms.some(q=>inside(q,{x,y},.05)))return;
  const q={x,y,floor,bridge:'ns',openRoutes:kilnDraftGate};
  if(!tideLand.support(q,.377,q))return;
  checked++;
  const marks=skin.heights(x,y);
  const msg=JSON.stringify([x,y,q.floor,marks]);
  assert.ok(marks.some(z=>Math.abs(z-q.floor)<.12),'no surface where the body stands '+msg);
  assert.ok(marks.every(z=>z<=q.floor+.13||z>=q.floor+2),'land goes through the moving body '+msg);
 }
 prove(427.1249753896,50.2347714715,0);
 prove(428.113425207,51.929056009,.742);
 for(const way of ways){
  const {deck,cold,yard,draft}=way.kiln;
  for(const row of [deck,cold,yard,draft].filter(Boolean)){
   for(let j=1;j<row.length;j++){
    const a=row[j-1],b=row[j],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy),ticks=Math.ceil(l*5);
    for(let i=0;i<=ticks;i++)for(const d of [-1.87,-1.56,-1.05,-.5,0,.5,1.05,1.56,1.87]){
     const t=i/ticks;
     prove(a.x+dx*t-d*dy/l,a.y+dy*t+d*dx/l,a.h+t*(b.h-a.h));
    }
   }
  }
 }
 assert.ok(checked>800,'did not really cover the occupied ramps');
});
