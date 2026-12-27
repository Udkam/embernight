import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry,Float32BufferAttribute} from '../src/vendor/three.min.js';
import {tideLand} from '../src/game/land.js';
import {guidance} from '../src/game/libretto.js';
import {walkLine} from '../src/game/street-route.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {terraces,westSpur} from '../src/game/ebb/morning-vale-banks.js';
import {gardenTerrace} from '../src/game/ebb/petal-trellis.js';
import {lead} from '../src/game/ebb/skiff.js';
import {openFieldGate} from '../src/game/ebb/spring-field-set.js';
import {buildSpringGorge} from '../src/game/ebb/spring-paths-gorges.js';
import {shed} from '../src/game/ebb/morning-vale-houses.js';
import {springFields,springFieldAt} from '../src/game/ebb/spring-fields.js';
import {isSpringFoot,useSpringFoot} from '../src/game/ebb/spring-paths.js';
import {gradeSupport,legacyGradeFloor} from '../src/game/tide/ground.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const field=springFields.find(q=>q.slug==='WindField');
const radius=.377,home=islands.Petals;
const sides=home.edge.map(([x,z],i)=>{
 const [u,v]=home.edge[(i+1)%home.edge.length];
 return [home.x+x,home.y+z,u-x,v-z,Math.hypot(u-x,v-z)];
});
const inside=(x,z,r=0)=>sides.every(([a,b,u,v,d])=>(z-b)*u-(x-a)*v>=r*d);

test('both field mouths meet the old Petals clay at grade without adding a persistent crossing',()=>{
 assert.equal(field.street,'Petals');
 assert.equal(field.end,'Petals');
 assert.equal(crossings[field.slug],undefined);
 for(const [x,z]of [field.points[0],field.points.at(-1)]){
  assert.ok(inside(x,z,radius));
  assert.equal(springFieldAt(x,z,radius).floor,0);
 }
 const [x,y]=field.center,p=useSpringFoot({x,y,floor:4.6});
 assert.equal(gradeSupport(p,radius)?.way,field);
 assert.equal(gradeSupport({...p,spring:true},radius),null);
 assert.equal(gradeSupport(p,radius,0),null);
 assert.equal(legacyGradeFloor({id:'Petals',p:useSpringFoot({x,y,floor:0})}),null);
 assert.equal(springFieldAt(200,-132,radius),null,'open water under the sea cave');
});

test('the plateau keeps a flat turning space and a higher northern rim, clear of both old roads',t=>{
 const [x,z]=field.center;
 assert.deepEqual(field.center,[195,-146.8]);
 for(const u of [-3,0,3])for(const v of [-3,0,3])
  assert.ok(Math.abs(springFieldAt(x+u,z+v,radius).floor-4.6)<1e-8);
 const crest=springFieldAt(x,-156.7,radius);
 assert.ok(crest.floor>=5.4&&crest.floor<=5.9);
 const [l,r,n,s]=field.bounds,pitch=.25,area=pitch*pitch;
 const foot=useSpringFoot({sluice:true});
 let walk=0,high=0,level=0,star=Infinity,seed=Infinity,step=0;
 for(let a=l+pitch/2;a<r;a+=pitch)for(let b=n+pitch/2;b<s;b+=pitch){
  const q=field.sample(a,b);
  if(q.edge<0)continue;
  if(inside(a,b))assert.equal(q.floor,0,'the rising shoulder starts outside the clay');
  star=Math.min(star,-gradeProfile(crossings.EpicycleToPetals.nursery,a,b).edge);
  seed=Math.min(seed,-gradeProfile(crossings.PetalsToAurora.nursery,a,b).edge);
  assert.match(field.paint(a,b,q),/^[0-9a-f]{6}$/i);
  if(q.edge<radius)continue;
  Object.assign(foot,{x:a,y:b,floor:q.floor});
  const p={x:a,y:b};
  assert.ok(tideLand.support(p,radius,foot));
  assert.ok(Math.abs(p.floor-q.floor)<1e-8);
  walk+=area;
  if(q.floor>=4.6-1e-8)high+=area;
  if(Math.abs(q.floor-4.6)<1e-8)level+=area;
  for(const other of [field.sample(a+pitch,b),field.sample(a,b+pitch)])
   if(other.edge>=radius)step=Math.max(step,Math.abs(other.floor-q.floor));
 }
 t.diagnostic(`Walkable ${walk} m², plateau ${high} m², level ${level} m², max rise per 25 cm ${step.toFixed(3)} m`);
 assert.ok(walk>650&&high>500&&level>350);
 assert.ok(star>4&&seed>5);
 assert.ok(step<.21);
});

test('the full switchback supports both directions and a three-metre-wide running line',()=>{
 for(const path of [field.points,field.points.toReversed()]){
  const foot=useSpringFoot({x:path[0][0],y:path[0][1],floor:0,sluice:true});
  let length=0,peak=0;
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z,d=Math.hypot(dx,dz),n=Math.ceil(d/.12);
   length+=d;
   for(let j=0;j<=n;j++){
    const a=x+dx*j/n,b=z+dz*j/n;
    const p={x:a,y:b};
    assert.ok(tideLand.support(p,radius,foot));
    peak=Math.max(peak,Math.abs(foot.floor-p.floor)*n/d);
    Object.assign(foot,p);
    for(const offset of [-1.55,1.55]){
     const side=springFieldAt(a-dz*offset/d,b+dx*offset/d,radius);
     assert.equal(side?.field,field);
    }
   }
  }
  assert.equal(foot.floor,0);
  assert.ok(length>80&&peak<.49);
 }
});

function restoreVisit(j){
 const {x,y,floor,dodge}=j.s.p;
 assert.ok(j.save()&&!j.s.saved);
 assert.ok(isSpringFoot(j.data.state.p)&&validCheckpoint(j.data));
 assert.equal(validCheckpoint(JSON.parse(JSON.stringify(j.data))),false);
 j.resume();
 const p=j.s.p;
 assert.ok(isSpringFoot(p));
 assert.equal(gradeSupport(p,p.r,p.floor)?.way,field);
 assert.deepEqual([p.x,p.y,p.floor,p.dodge?.t],[x,y,floor,dodge?.t]);
}

// Walk from the actual spawn and use the production arrow on the way
// home. No position, velocity, pin or unlock is written into the state.
for(const reverse of [false,true])test('climb from the '+(reverse?'north':'west')+
 ' mouth, resume a sideways dodge and follow the other exit back to Mayfly',t=>{
 const j=visitGarden(214,{}, {spring:true});
 const path=reverse?field.points.toReversed():field.points;
 const peak=path.findIndex(([x,z])=>x===field.center[0]&&z===field.center[1]);
 const [ex,ez]=path.at(-1);
 const checkExit=goal=>{
  const g=guidance(j.s);
  assert.equal(g?.road,field.slug);
  assert.equal(g.to,home.id);
  assert.equal(g.goal,goal);
  assert.deepEqual(g.line.at(-1),{x:ex,y:ez,floor:0});
  assert.ok(walkLine(j.s.p,g.line)?.length);
 };
 walkTheater(j,[...crossings.MayflyToPetals.points,[home.x,home.y],...path.slice(0,peak+1)]);
 checkExit(home.id);
 const {x,y,steps}=j.s.p,side=reverse?1:-1;
 j.press('dash',side*Math.PI/2,'look');
 for(let i=0;i<32;i++){
  j.step({x:0,y:side});
  const p=j.s.p;
  assert.ok(isSpringFoot(p));
  assert.equal(gradeSupport(p,p.r)?.way,field);
  assert.ok(Math.abs(field.sample(p.x,p.y).floor-p.floor)<1e-7);
  if(i===8){
   assert.ok(p.dodge&&p.steps<steps);
   restoreVisit(j);
  }
 }
 assert.ok(!j.s.p.dodge&&Math.abs(j.s.p.x-x)<.15&&(j.s.p.y-y)*side>4);
 walkTheater(j,[field.center,...path.slice(peak+1,peak+3)]);
 j.press('map');j.press('loc/Mayfly');j.press('accept');j.press('map');
 assert.equal(j.s.pin,'Mayfly');
 checkExit('Mayfly');
 restoreVisit(j);j.step({});
 assert.equal(j.s.pin,'Mayfly');
 checkExit('Mayfly');
 let shore=false,approach=false,ticks=0;
 for(;ticks<1200;ticks++){
  const {s}=j,p=s.p;
  assert.ok(!s.fight&&!s.cut&&!s.death);
  const site=tideLand.site(p,.394);
  if(site==='Mayfly')break;
  if(site===home.id)shore=true;
  const g=guidance(s);
  assert.equal(g?.goal,'Mayfly');
  if(!shore)assert.equal(g.road,field.slug);
  if(g.road==='MayflyToPetals')approach=true;
  const q=lead(p,g.line,4.32),d=Math.hypot(q.x-p.x,q.y-p.y);
  assert.ok(d>.01);
  j.step({x:(q.x-p.x)/d,y:(q.y-p.y)/d});
 }
 t.diagnostic(`Guided return in ${ticks} ticks`);
 assert.ok(shore&&approach&&ticks<1200);
 assert.equal(j.s.id,'Mayfly');
 assert.equal(j.s.p.floor,0);
 assert.equal(j.s.pin,null);
});

function sampleFace(a,b,c,visit){
 const span=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2]);
 const n=Math.max(1,Math.ceil(Math.max(span(a,b),span(a,c),span(b,c))/.22));
 for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++)
  visit(a.map((v,l)=>v+((b[l]-v)*i+(c[l]-v)*j)/n));
}

// The AABB of the cliff overlaps the field. Walk through the actual
// triangles, allowing rock below the tread and testing the entire roof.
function clearance(build){
 let gap=Infinity;
 build({facet(poly){
  for(let k=2;k<poly.length;k++){
   const [a,b,c]=[poly[0],poly[k-1],poly[k]];
   if(Math.max(a[1],b[1],c[1])<-.08)continue;
   sampleFace(a,b,c,([x,h,z])=>{
    const q=field.sample(x,z);
    if(h>=q.floor-.08)gap=Math.min(gap,-q.edge);
   });
  }
 }});
 assert.ok(Number.isFinite(gap));
 return gap;
}

test('the actual cave crown, rock spine and seed loft clear both shoulders',t=>{
 const cliff=clearance(b=>buildSpringGorge('WestPeaks',b));
 const loft=clearance(b=>shed(b,true,true));
 t.diagnostic(`Exposed cliff gap ${cliff.toFixed(3)} m, loft gap ${loft.toFixed(3)} m`);
 assert.ok(cliff>.3&&loft>1.25);
});

// Both tips of a long trellis rail may be outside the road. Its middle
// can still cross above the tread even if every vertex passed the cut.
test('old terrace beams and the two rock groups stay below both field entrances',()=>{
 const rails=b=>gardenTerrace(home,b,{facet(){}});
 for(const [name,build,x,z]of [['MorningTerraces',rails,home.x,home.y],
   ['SeedSpur',westSpur,0,0],['NurseryBank',terraces,0,0]]){
  const xyz=[];
  build({facet(v){
   for(let i=2;i<v.length;i++)xyz.push(...v[0],...v[i-1],...v[i]);
  }});
  const geometry=new BufferGeometry();
  const position=new Float32BufferAttribute(xyz,3);
  geometry.setAttribute('position',position);
  openFieldGate({name,geometry},x,z);
  let cut=0;
  for(let i=0;i<position.count;i+=3){
   const at=j=>[position.getX(j)+x,position.getY(j),position.getZ(j)+z,xyz[j*3+1]];
   sampleFace(at(i),at(i+1),at(i+2),([u,h,v,prior])=>{
    const q=field.sample(u,v);
    if(q.edge<radius)return;
    if(prior>q.floor)cut++;
    if(h>=q.floor-.05)assert.fail(name+' at '+u+', '+v);
   });
  }
  geometry.dispose();
  assert.ok(cut>0,name+' must exercise the entrance cut');
 }
});
