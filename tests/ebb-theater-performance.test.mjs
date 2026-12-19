import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {areas,direction,inside} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gesture} from '../src/game/anticipation.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {glassTrip,glassQuench} from './ebb-glasshouse-replay.mjs';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {mount as mountActors} from '../src/game/rig.js';
import {checkpoint} from '../src/game/tide/record.js';
import {stoopDepth} from '../src/game/ebb/theater-stoop.js';
import {shadowSeat} from '../src/game/ebb/theater-yard.js';
import {lowerWalk,stageEntry,juryExit,replayTheater,walkTheater,approachShadow,raiseShadow} from './ebb-theater-replay.mjs';

const fixture={skip:!process.env.EAVES_FIXTURE};
const visible=o=>!!o&&o.visible&&(!o.parent||visible(o.parent));
const v=new T.Vector3();
function vertices(group,visit){
 group.traverse(mesh=>{
  if(!mesh.geometry||!visible(mesh))return;
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
   visit(v.x,v.y,v.z);
  }
 });
}
function limits(group){
 let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity,bottom=Infinity;
 vertices(group,(x,h,y)=>{
  left=Math.min(left,x);right=Math.max(right,x);
  back=Math.min(back,y);front=Math.max(front,y);
  bottom=Math.min(bottom,h);
 });
 assert.ok(Number.isFinite(bottom));
 return {left,right,back,front,bottom};
}
async function company(){
 globalThis.self ||= globalThis;
 async function shipped(name){
  const bin=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const glb=await loader.parseAsync(bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength),'');
  return glb.scene;
 }
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(shipped));
 const scene=new T.Scene();
 const light={material(){
  const m=new T.ShaderMaterial();
  m.uniforms=new Proxy({}, {get:(store,key)=>store[key]??={value:['wick','tang'].includes(key)?new T.Vector4():0}});
  return m;
 }};
 const stage=mountDelta(scene,ebb,light,tideStage(scene,tide,light));
 const actors=mountActors(scene,base,light,stage);
 const byName=name=>scene.getObjectByName(name);
 const people=[];
 scene.traverse(o=>{if(o.name==='Pilgrim')people.push(o);});
 const show=(s,ratio=16/9,reduced=false)=>{
  const pose={x:s.p.x,z:s.p.y,w:ratio<1?14:26,phi:.75};
  actors.draw(s,s.now,{...pose,room:s.id,mode:'play',portrait:ratio<1,
   h:pose.w/ratio,center:{...pose,depth:19},theta:0,actors:[],reduced});
  scene.updateMatrixWorld(true);
  const active=people.filter(visible);
  assert.ok(active.length);
  return active;
 };
 return {show,byName,ebb};
}
let troupe;
test.before(async()=>{if(!fixture.skip)troupe=await company();});

test('quenching tips only the matching blowpipe, both benches stay inside the actual posts and settle after victory',fixture,()=>{
 const {show,byName}=troupe,o=areas.GlassShed;
 for(const [s,side]of [[glassTrip(91).s,'none'],[glassQuench('west').s,'West'],
   [glassQuench('east').s,'East'],[glassQuench('miss').s,'none'],[glassTrip(0,'won').s,'done']]){
  show(s);
  const stone=byName('GlasshouseFloor');
  assert.ok(visible(stone));assert.equal(stone.material.uniforms.printGain.value,0);
  let rack=false;
  vertices(stone,(x,h,y)=>{
   if(h>3)rack=true;
   if(h>.07)assert.ok(!inside(o,{x,y},.1));
  });
  assert.ok(rack);
  for(const [x,y,r]of o.props){
   const name=x>0?'East':'West',seat=byName(name+'GlassLathe');
   assert.ok(visible(seat));
   let wide=0;
   vertices(seat,(u,h,v)=>{
    wide=Math.max(wide,Math.hypot(u-x-o.x,v-y-o.y));
    assert.ok(h>=0&&h<1.43);
   });
   assert.ok(wide<r&&wide>r-.08);
   assert.equal(visible(seat.getObjectByName('FlatBeads')),side==='done');
   const pipe=seat.getObjectByName('Blowpipe');
   assert.equal(pipe.rotation.z<-.42,name===side);
   assert.equal(pipe.rotation.x!==0,name===side);
  }
 }
});

test('every workshop bridge has solid facing beneath both wheel tracks and the centre of each old span',fixture,()=>{
 const {show,byName}=troupe;
 show(glassTrip(91).s);
 for(const slug of ['PropsToGlassShed','ApronToGlassShed','GlassShedToLightwell','GlassShedToFrit']){
  const mesh=byName('GlassTread_'+slug),way=crossings[slug],triangles=[],tri=[];
  assert.ok(visible(mesh));assert.equal(mesh.material.uniforms.printGain.value,0);
  vertices(mesh,(x,h,y)=>{
   assert.ok(h<=0&&h>=-1.914);
   tri.push([x,y,h]);
   if(tri.length===3){
    if(tri.every(v=>v[2]>=-.245))triangles.push(tri.slice());
    tri.length=0;
   }
  });
  function covers(x,y){
   return triangles.some(t=>{
    const sides=t.map(([u,v],i)=>{
     const [a,b]=t[(i+1)%3];
     return (a-u)*(y-v)-(b-v)*(x-u);
    });
    return sides.every(d=>d>=-1e-5)||sides.every(d=>d<=1e-5);
   });
  }
  for(let i=1;i<way.points.length;i++){
   const [a,b]=way.points[i-1],[x,y]=way.points[i],dx=x-a,dy=y-b,len=Math.hypot(dx,dy);
   for(const f of [.23,.57,.862])for(const k of [-1,0,1]){
    const off=k*(way.width*.5-.19)/len;
    assert.ok(covers(a+f*dx-off*dy,b+f*dy+off*dx),slug+' '+[i,f,k]);
   }
  }
 }
 assert.equal(byName('GlassTread_DoubledSilver'),undefined);
});

test('light follows a real bead on both hands, the last tail scale and the moving jaw without dipping underground',fixture,()=>{
 const place=(q,x,y,z)=>q.localToWorld(new T.Vector3(x,y,z));
 for(const [key,ticks]of [['Bead',[91,513]],['Gecko',[207,217,228,236,248,256,420,443,513]]]){
  const root=troupe.ebb.getObjectByName(key).clone(true),parts={},hands=new Set();
  root.traverse(q=>parts[q.name]=q);
  for(const tick of ticks){
   const e=glassTrip(tick).s.enemies.find(a=>a.model===key);
   root.position.set(0,e.z+.023,0);root.scale.setScalar(e.size);root.rotation.set(0,0,0,'YXZ');
   poseLow(e,{root,parts},1.1,gesture(e),0,0,0,false);root.updateMatrixWorld(true);
   const {tip}=lowerSocket(e,parts,place);
   const jaw=e.attack.id==='silverTongue',node=parts[key+(key==='Bead'?'Orbit':jaw?'Head':'Tail')];
   const p=node.geometry.attributes.position;
   let d=Infinity;
   for(let i=0;i<p.count;i++)d=Math.min(d,tip.distanceTo(v.fromBufferAttribute(p,i).applyMatrix4(node.matrixWorld)));
   assert.ok(d<.005&&tip.y>.16);
   if(jaw)assert.ok(e.attack.stage==='live'&&Math.abs(tip.x)<.14&&tip.z>1.2);
   if(key==='Bead')hands.add(e.flank);
  }
  if(key==='Bead')assert.equal(hands.size,2);
 }
});

test('a changing grade bends the real traveller once at each end, leaving the walk and the deck above alone',fixture,()=>{
 const {show,byName}=troupe;
 const j=walkTheater(replayTheater(),juryExit);
 const peel=()=>byName('Backstage_PropsToApron').children[0].material.uniforms.peel.value;
 let amount=0,peak=0,raised=0;
 const check=s=>{
  const depth=stoopDepth(s.p);
  assert.ok(Math.abs(depth-amount)<.081);
  if(depth>amount)raised+=depth-amount;
  amount=depth;peak=Math.max(peak,depth);
 };
 walkTheater(j,lowerWalk.slice(0,9),check);
 const p=j.s.p,here=structuredClone(p);
 const [actor]=show(j.s);
 assert.deepEqual(p,here);assert.equal(peel(),p.floor);
 assert.ok(peak===1&&stoopDepth({...p,floor:1.22})===0);
 const mantle=actor.getObjectByName('Mantle');
 assert.ok(mantle.rotation.x>.91);
 walkTheater(j,lowerWalk.slice(9),check);
 assert.ok(amount===0&&raised<1.02);
 assert.equal(show(j.s)[0],actor);
 assert.equal(peel(),0);assert.ok(mantle.rotation.x<.5);
 raised=0;
 walkTheater(j,lowerWalk.toReversed(),check);
 assert.ok(amount===0&&raised>=1&&raised<1.02);
});
test('under the upper stage, ordinary strokes, guards and all four dash echoes clear the timber at the soles and crown',fixture,()=>{
 const {show}=troupe;
 const start=walkTheater(replayTheater(),[...juryExit,...lowerWalk.slice(0,9)]);
 const cp=checkpoint(start.s);
 for(const action of ['light','heavy','guard','dash']){
  const j=replayTheater(cp),{s}=j;
  j.press(action,s.p.a,'look');
  let seen=false,many=0;
  for(let i=0;i<75;i++){
   j.step({});
   seen||=!!(action==='guard'?s.p.guard:action==='dash'?s.p.dodge:s.p.swing);
   if(i%3)continue;
   assert.equal(stoopDepth(s.p),1);
   const bodies=show(s,i%2?16/9:390/844);
   many=Math.max(many,bodies.length);
   for(const body of bodies){
    let top=-Infinity,sole=Infinity;
    vertices(body,(_,h)=>{
     top=Math.max(top,h-s.p.floor);sole=Math.min(sole,h-s.p.floor);
    });
    assert.ok(top>1.4&&top<1.88&&sole>=0&&sole<.036,JSON.stringify({action,i,top,sole}));
   }
  }
  assert.ok(seen);
  if(action==='dash')assert.equal(many,5);
 }
});

test('the first possible dash reaches an already clear hem and reduced motion opens the same doorway',fixture,()=>{
 const {show,byName}=troupe;
 const j=approachShadow(),{s}=j;
 const [hero]=show(s),curtain=byName('ShadowScreen'),spindle=byName('ShadowReel');
 assert.equal(curtain.scale.y,1);assert.ok(!visible(byName('ShadowSinger')));
 raiseShadow(j);show(s,390/844,true);
 assert.ok(curtain.scale.y<.09&&spindle.rotation.x>4.95);
 show(s);assert.equal(curtain.scale.y,1);assert.equal(spindle.rotation.x,0);
 j.press('dash',direction(s.p,shadowSeat),'look');
 let crossed=0,previous=1;
 for(let i=0;i<37;i++){
  const a=direction(s.p,shadowSeat);
  j.step({x:Math.cos(a),y:Math.sin(a)});
  if(!i)assert.ok(s.p.dodge);
  show(s);
  assert.ok(curtain.scale.y<=previous);
  previous=curtain.scale.y;
  const box=limits(curtain);
  let high=-Infinity;
  vertices(hero,(x,h,y)=>{
   if(x>=box.left&&x<=box.right&&y>=box.back&&y<=box.front)high=Math.max(high,h);
  });
  if(Number.isFinite(high)){
   crossed++;
   assert.ok(high<box.bottom,JSON.stringify({i,high,hem:box.bottom}));
  }
 }
 assert.ok(crossed>8&&s.p.y< -36&&previous<.09);
});
test('the two paper players bow separately, stay apart, resume a saved performance and stand up on retreat',fixture,()=>{
 const {show,byName}=troupe;
 const j=raiseShadow(approachShadow());
 for(let n=0;n<110;n++)j.step({});
 walkTheater(j,stageEntry.slice(0,3));show(j.s);
 const a=byName('ShadowGeneral'),b=byName('ShadowSinger');
 assert.ok(visible(a)&&visible(b));
 assert.ok(!a.rotation.z&&!b.rotation.z);
 const first=[424.211,-36.185];
 walkTheater(j,[first]);show(j.s);
 assert.ok(a.rotation.z<-.115&&!b.rotation.z);
 walkTheater(j,stageEntry.slice(-1));show(j.s);
 assert.ok(a.rotation.z<-.302&&b.rotation.z>.37);
 const gap=()=>limits(b).left-limits(a).right;
 assert.ok(gap()>.43);
 const stance=()=>[a,b].flatMap(m=>[m.position.x,m.position.y,m.rotation.z]);
 const saved=stance(),k=replayTheater(checkpoint(j.s));
 show(k.s,390/844);assert.deepEqual(stance(),saved);
 walkTheater(k,[first]);show(k.s);
 assert.ok(a.rotation.z<-.115&&!b.rotation.z);
 walkTheater(k,stageEntry.slice(0,3).toReversed());show(k.s);
 assert.ok(!a.rotation.z&&!b.rotation.z&&gap()>.96);
 show(approachShadow().s);
 assert.ok(!visible(a)&&!visible(b)&&byName('ShadowScreen').scale.y===1);
});
