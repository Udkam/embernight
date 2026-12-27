import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings,gardenRoot} from '../src/game/ebb/delta.js';
import {section} from '../src/game/tide/town-layout.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {buildSpringRidge} from '../src/game/ebb/spring-paths-ridge.js';
import {buildSpringCrossing,crossingSurvey} from '../src/game/ebb/spring-paths-crossing.js';
import {buildSpringScarp} from '../src/game/ebb/spring-paths-scarp.js';

const {hypot,min,max}=Math;
const link=crossings.DewfallToPetals,original=structuredClone(link);
function collect(build){
 const triangles=[];
 build({facet(points,ink,up,lit){
  for(let i=1;i<points.length-1;i++)
   triangles.push({p:[points[0],points[i],points[i+1]],ink,lit});
 }});
 return triangles;
}
const bridge=collect(b=>buildSpringCrossing(b,link)),bank=collect(buildSpringScarp);

test('two timber reaches pass water under the old ink crossing and meet a solid pier',t=>{
 assert.deepEqual(link,original);
 assert.ok(bridge.length<9000&&bank.length<4000);
 const middle=link.points[1];
 for(const [x,z]of [link.points[0],link.points[2]]){
  const dx=middle[0]-x,dz=middle[1]-z,length=hypot(dx,dz);
  const along=([u,,v])=>((u-x)*dx+(v-z)*dz)/length;
  // Project every triangle touching this band onto the bridge axis.
  // Only count slices clear from one side all the way to the other.
  const occupied=[];
  for(const {p}of bridge){
   if(p.every(v=>v[1]>-.55)||p.every(v=>v[1]<-.91))continue;
   const d=p.map(along);
   occupied.push([min(...d),max(...d)]);
  }
  let width=0,longest=0;
  const blocked=d=>occupied.some(([a,b])=>a<=d&&d<=b);
  for(let i=150;i<=310;i++){
   width=blocked(i*.05)?0:width+1;
   longest=max(longest,width);
  }
  assert.ok(longest*.05>=2,'a continuous wall has filled a timber opening');
  assert.ok(blocked(length-1.5),'missing the rock foot of the centre pier');
  t.diagnostic('Clear crossflow under the span from X '+x+' at least '+(longest*.05).toFixed(2)+' m');
 }
});

test('new ledges stay outside the nursery and the locked return route',t=>{
 const roads=[gardenRoot.nursery,crossings.PetalsToAurora.nursery];
 const gaps=[Infinity,Infinity],diagonal=crossingSurvey(link).nursery;
 for(const pieces of [bridge,bank]){
  for(const {p,lit}of pieces){
   assert.ok(!lit&&p.every(v=>v.every(Number.isFinite)));
   const centre=p[0].map((x,i)=>(x+p[1][i]+p[2][i])/3);
   for(const [x,,z]of [...p,centre]){
    for(const [i,road]of roads.entries())gaps[i]=min(gaps[i],-section(road,x,z).edge);
    if(pieces===bank)assert.ok(section(diagonal,x,z).edge<-.25);
   }
  }
 }
 assert.ok(gaps[0]>.3&&gaps[1]>.5);
 t.diagnostic('Clearance beside the return route and nursery '+gaps.map(g=>g.toFixed(3)).join(' / ')+' m');
});

test('amber sap forms small isolated spots and no long pale inlay on the ridge',()=>{
 const tree=collect(b=>buildSpringRidge(b,springPaths(crossings).ridge));
 const spots=[];
 for(const {p,ink,lit}of tree){
  const r=ink>>16,g=ink>>8&255,b=ink&255;
  assert.ok(!lit&&min(r,g,b)<98,'bright continuous porcelain has returned');
  if(r>155&&b<32)spots.push(...p);
 }
 assert.ok(spots.length);
 const ordered=spots.map(([x])=>x).sort((a,b)=>a-b);
 let first=ordered[0],previous=first,groups=1;
 for(const x of ordered){
  if(x-previous>.7){groups++;first=x;}
  assert.ok(x-first<.44,'a sap spot has become a continuous strip');
  previous=x;
 }
 assert.ok(groups>=4);
});
