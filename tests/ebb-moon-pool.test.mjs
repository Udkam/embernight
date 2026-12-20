import assert from 'node:assert/strict';
import test from 'node:test';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,inside} from '../src/game/land.js';
import {poolReplay} from './ebb-moon-pool-replay.mjs';
import {actorStage} from './ebb-actor-stage.mjs';
import {islands,creeks,crossings} from '../src/game/ebb/delta.js';
import {bowl,openWaterEdge,carriedLight,shadowOnGlass} from '../src/game/ebb/moon-pool-plan.js';
import {buildObservatory} from '../src/game/ebb/observatory-set.js';
import {measureSteps} from '../src/game/ebb/sky-causeway.js';
import {streetFrame} from '../src/game/street-frame.js';
import {gradePlan,gradeProfile} from '../src/game/ebb/graded-path.js';
import {eclipseLeafState} from '../src/game/ebb/eclipse-leaf-set.js';

const o=islands.Umbra;
const roads=creeks.Umbra.map(q=>q.path).filter(p=>p.observatory);

test('the glazed bowl fits inside dry ground and none of the three road caps covers the paper street',()=>{
 for(let j=0;j<360;j++){
  const t=j*Math.PI/180;
  assert.ok(inside(areas.Umbra,{x:o.x+1.042*bowl.x*Math.cos(t),y:o.y+1.042*bowl.z*Math.sin(t)}));
 }
 assert.equal(roads.length,3);
 for(const p of roads){
  let area=0,worst=Infinity;
  buildObservatory({facet(ps){
   for(const [x,,z] of ps)worst=Math.min(worst,openWaterEdge(x,z));
   area++;
  }},p);
  assert.ok(area>320&&worst>-.2,p.slug+' '+worst);
 }
});

test('quarter marks on both wagon tracks and the causeways keep a metre over the sloping shoulder',()=>{
 for(const p of [...roads,crossings.ClappersToLongWatch]){
  const plan=gradePlan(p),steps=measureSteps(plan);
  let before=0;
  for(let i=1;i<plan.points.length;i++){
   const [x,y]=plan.points[i-1],[a,b]=plan.points[i],coords=[];
   const size=Math.hypot(x-a,y-b),u=x*.5+a*.5,v=y*.5+b*.5;
   steps(u,v,coords,0);
   assert.ok(Math.abs(coords[0]-before-size/2)<1e-6,p.slug);
   assert.ok(Math.abs(coords[1])<1e-6);
   assert.ok(Math.abs(coords[2]-gradeProfile(plan,u,v).edge)<1e-6);
   before+=size;
  }
 }
});

test('the receding half-shadow owns the pool before the opposite forecast',()=>{
 const z={kind:'umbra',shape:'wedge',a:.581,reach:1.432,x:o.x+.83,y:o.y-.31,r:17.31,t:1.22,wind:1,life:1.36};
 const b={...z,t:.64,a:z.a+Math.PI};
 const s={id:o.id,fight:{strokes:[b,z]}};
 const f=shadowOnGlass(s);
 assert.ok(f.fallen&&f.axis[0]>0&&Math.abs(f.origin[0]-.83)<.001);
 assert.ok(Math.abs(f.axis[2]-Math.cos(z.reach))<1e-8);
 z.t=z.life;
 const g=shadowOnGlass(s);
 assert.ok(!g.fallen&&g.axis[0]<0);
 b.cut=true;assert.equal(shadowOnGlass(s),null);
 b.cut=false;s.id='Sight';assert.equal(shadowOnGlass(s),null);
});

function inspect(stage,s){
 stage.show(s);
 const glass=stage.named('UmbraGlass'),bed=stage.named('DrownedAlley');
 assert.equal(glass.material.depthWrite,false);
 assert.equal(glass.material.transparent,true);
 assert.ok(stage.bounds('DrownedAlley').bottom< -4);
 assert.ok(stage.bounds('DrownedAlley').top<.005);
 assert.ok(stage.bounds('HareInlay').top>4.7);
 const face=stage.named('HareInlay');
 let clearance=Infinity,n=0,visible=new Set();
 for(const m of face.parent.children){
  if(!m.geometry||m===bed)continue;
  const v=m.geometry.attributes.position;
  for(let i=0;i<v.count;i++){
   if(v.getY(i)<.075)continue;
   const x=v.getX(i),z=v.getZ(i),p={x:o.x+x,y:o.y+z};
   if(z< -11.1){
    n++;
    assert.ok(!inside(areas.Umbra,p));
    for(const street of roads)clearance=Math.min(clearance,-gradeProfile(gradePlan(street),p.x,p.y).edge);
   }else{
    const index=o.props.findIndex(([u,w,r])=>Math.hypot(x-u,z-w)<=r);
    assert.notEqual(index,-1,'obstacle overhang at '+x+', '+z);
    visible.add(index);
   }
  }
 }
 assert.ok(n>3200&&clearance>.52,'basin shoulder clearance '+clearance);
 assert.equal(visible.size,3);
}

test('an ordinary clear lights the street over time, without requiring a draw, a new slot or reading the page',async()=>{
 const stage=await actorStage(),glints=[],sites=[];
 const {marks}=poolReplay((name,s)=>{
  sites.push(name);
  assert.equal(s.id,'Umbra');
  const glow=carriedLight(s,false);
  if(name==='south'){
   inspect(stage,s);
   assert.equal(eclipseLeafState(s),'closed');
   const normal={x:s.p.x,z:s.p.y,w:27,phi:.78,theta:0};
   const wide=streetFrame(s,16/9,normal),quiet=streetFrame(s,16/9,normal,true);
   assert.ok(wide.z<normal.z-9&&wide.phi<.48&&wide.w>35);
   assert.equal(quiet.theta,0);
  }
  if(name==='after'){
   assert.ok(glow>=0&&glow<.9);
   assert.equal(carriedLight(s,true),1);
   assert.equal(eclipseLeafState(s),'waiting');
   const cp=checkpoint(s);
   assert.ok(validCheckpoint(cp));
   assert.equal(carriedLight(cp.state,false),1);
  }
  if(['after','paper','lit'].includes(name))glints.push(glow);
  if(name==='left')assert.equal(eclipseLeafState(s),'filed');
 });
 assert.ok(glints[0]<glints[1]&&glints[2]===1);
 assert.equal(sites.length,12);
 assert.ok(marks.south<marks.shine&&marks.after<marks.left);
});
