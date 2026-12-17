import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {areas,inside,tideLand} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {kilnDraftGate} from '../src/game/ebb/kiln-spine.js';
import {mountKilnWay} from '../src/game/ebb/kiln-way-set.js';

const ways=[crossings.BiscuitToFlue,crossings.FlueToVitrify],rooms=['Biscuit','Flue','Vitrify'].map(id=>areas[id]);
function height(f,x,y){
 const [[ax,az,ay],[bx,bz,by],[cx,cz,cy]]=f;
 const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(d)<.000001)return null;
 const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/d,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/d,w=1-u-v;
 return Math.min(u,v,w)<-.00003?null:u*az+v*bz+w*cz;
}
test('the same mesh that is drawn has ground but no intersecting scenery under the first kiln ridge and along every surveyed return',()=>{
 const table=new Map();
 function add(t){
  const xs=t.map(q=>Math.floor(q[0])),ys=t.map(q=>Math.floor(q[2]));
  for(let x=Math.min(...xs);x<=Math.max(...xs);x++)for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    const k=x+'/'+y;if(!table.has(k))table.set(k,[]);table.get(k).push(t);
  }
 }
 const light={material:()=>({uniforms:{fade:{value:1},bakedClay:{value:0}}})};
 const parts=new Proxy({},{get:()=>new Group()});
 const batch=()=>({bake:()=>new Group(),facet:(p,c,up)=>{
  if(up)for(let i=1;i<p.length-1;i++)add([p[0],p[i],p[i+1]]);
 }});
 for(const w of ways)mountKilnWay(w,batch,light,parts);
 let checked=0;
 function prove(x,y,floor){
  if(rooms.some(q=>inside(q,{x,y},.05)))return;
  const q={x,y,floor,bridge:'ns',openRoutes:kilnDraftGate};
  if(!tideLand.support(q,.377,q))return;
  checked++;
  const marks=(table.get(Math.floor(x)+'/'+Math.floor(y))||[]).map(f=>height(f,x,y)).filter(y=>y!=null);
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
