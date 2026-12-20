import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,BufferGeometry,BufferAttribute} from '../src/vendor/three.min.js';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {propRoom} from '../src/game/ebb/prop-room-set.js';
import {propLamps,propLights,propShade,namePropLights} from '../src/game/ebb/prop-room-lamps.js';
import {openings,pleat,cottonMotion} from '../src/game/ebb/prop-room-fan.js';
import {mountPropHouse} from '../src/game/ebb/prop-room-stage.js';
import {section} from '../src/game/tide/town-layout.js';
import {inside,areas} from '../src/game/land.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {propReplay} from './ebb-prop-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {passage} from './ebb-pilot.mjs';

const room=islands[propRoom];
let states;
function cp(k){
 if(!states)states=Object.fromEntries(propReplay({snap:['all','gold','pair','repeat','miss','silence','cotton',
  'glass','above','below','home']}).images);
 return structuredClone(states[k]);
}
function studio(){
 // Same facet count and degenerate rejection as the terrain batch.
 function batch(){
  const pts=[];
  return {facet(v,c){
   assert.ok(Number.isInteger(c));
   const a=v[0];
   for(let i=1;i<v.length-1;i++){
    const b=v[i],d=v[i+1],u=b.map((p,j)=>p-a[j]),z=d.map((p,j)=>p-a[j]);
    if(Math.hypot(u[1]*z[2]-u[2]*z[1],u[2]*z[0]-u[0]*z[2],u[0]*z[1]-u[1]*z[0])<.00001)continue;
    pts.push(...a,...b,...d);
   }
  },bake(m){
   assert.ok(pts.every(Number.isFinite));
   const geo=new BufferGeometry();geo.setAttribute('position',new BufferAttribute(new Float32Array(pts),3));
   return new Mesh(geo,m);
  }};
 }
 const g=new Group(),light={material:()=>({uniforms:{}})};
 const draw=mountPropHouse(room,g,batch,light);
 assert.equal(mountPropHouse(islands.Apron,g,batch,light),null);
 return {draw,get:id=>g.getObjectByName('Props · '+id)};
}

test('ordinary play extinguishes 3,2,1, repeats the first stroke and relights on a miss; the answer retires the stale toast',()=>{
 const {draw,get}=studio();
 for(const [tag,lit] of [['all',3],['gold',2],['pair',1],['repeat',2],['miss',3],['silence',0],['home',0],['all',3]]){
  const save=cp(tag);assert.ok(validCheckpoint(save));
  const s=save.state,arc=structuredClone(s.tide.arc);
  draw(s,{reduced:true});
  const luces=propLights(s);
  assert.equal(luces.length,lit,tag);
  assert.equal(propShade(s),3-lit,tag);
  assert.equal(get('扇灯托').visible,lit>0,tag);
  const titles=[];
  namePropLights({shade(){},text:(q,x,y)=>titles.push([q,x,y])},s,
   p=>[640+(p.x-room.x)*34.2,470+(p.y-room.y)*18],{w:1280,h:720});
  assert.equal(titles.length,lit?3:0);
  for(const [k,id] of ['青一','朱二','金三'].entries()){
   const lamp=get(id);
   assert.equal(lamp.visible,k<lit);
   if(k<lit){
    const p=propLamps(s).posts[k];
    assert.equal(luces[k].x,p.x);assert.equal(luces[k].y,p.y);
    assert.equal(titles[k][0],id);
   }else if(lit)assert.match(titles[k][0],/灭/);
  }
  if(tag==='all')assert.ok(titles[0][2]<350,'clear the centre recall instruction');
  if(tag==='repeat')assert.match(s.toast.msg,/重来，金三已熄/);
  if(tag==='miss')assert.match(s.toast.msg,/三盏都亮/);
  if(!lit){
   assert.equal(s.tide.arc.secrets.filter(q=>q==='silk').length,1);
   assert.ok(!s.toast?.msg?.includes('三盏灯'));
  }
  assert.deepEqual(s.tide.arc,arc,'rendering did not edit a save');
 }
});

test('a genuine encore hides all unsolved lamps, restores its partial pledge, and cannot pay a second time',()=>{
 for(const tag of ['pair','cotton']){
  const save=cp(tag),{draw,get}=studio();
  let frames=0;
  const {j}=passage({fromCheckpoint:save,collect:false,replay:['Props'],inspect(s){
   if(frames++%53)return;
   draw(s,{reduced:false});assert.equal(propLamps(s),null);
   assert.equal(propLights(s).length,0);assert.equal(get('扇灯托').visible,false);
  },sideTrip({battle}){battle('Props');}});
  assert.ok(frames>120);
  draw(j.s,{reduced:false});
  assert.equal(propShade(j.s),tag==='pair'?2:3);
  assert.equal(get('青一').visible,tag==='pair');
  assert.deepEqual(j.s.tide.arc.secrets,save.state.tide.arc.secrets);
 }
});

test('the cotton folds about a fixed pin at constant rib and cloth lengths, snapping only on reduced motion or a new state',()=>{
 const length=(a,b=[0,0,0])=>Math.hypot(...a.map((x,j)=>x-b[j]));
 for(let i=0;i<16;i++){
  const radius=2.616,edge=a=>length(pleat(i,radius,a),pleat(i+1,radius,a));
  for(const a of openings){
   assert.ok(Math.abs(length(pleat(i,radius,a))-radius)<1e-12);
   assert.ok(Math.abs(edge(a)-edge(openings[0]))<1e-12);
  }
 }
 const s={now:0};let v;
 const run=cottonMotion(a=>{v=a;});
 run(s,0,true);run(s,1,true);s.now=.186;run(s,1,true);
 assert.ok(v>openings[0]&&v<openings[1]);
 run(s,2,false);assert.equal(v,openings[2]);
 run({now:.2},3,true);assert.equal(v,openings[3]);
 run(s,0,true);assert.equal(v,openings[0]);
});

test('all four approach routes and both original stop circles remain clear, including the low and high saves',()=>{
 const paths=['TintToProps','PropsToGlassShed','PropsToApron','JudgesToProps'].map(k=>{
  const w=crossings[k];return w.silk||{points:w.points.map(([x,y])=>[x,y,0,w.width*.5])};
 });
 const {get,draw}=studio();
 for(const tag of ['all','gold','pair','cotton']){
  draw(cp(tag).state,{reduced:true});
  for(const name of tag==='all'?['绷骨间','棉扇']:['棉扇']){
   const q=get(name),rows=q.geometry.getAttribute('position').array;
   for(let i=0;i<rows.length;i+=3){
    const x=rows[i]+q.position.x,h=rows[i+1]+q.position.y,z=rows[i+2]+q.position.z;
    if(h<=.012||room.props.some(([u,v,r])=>Math.hypot(x-u,z-v)<r))continue;
    const pos={x:room.x+x,y:room.y+z};
    assert.ok(!inside(areas.Props,pos,.008));
    for(const way of paths)assert.ok(section(way,pos.x,pos.y,true).edge<.01);
   }
  }
 }
 for(const [tag,sign] of [['glass',0],['above',1],['below',-1],['home',0]]){
  const save=cp(tag),j=replayTheater(save);
  assert.equal(Math.sign(j.s.p.floor),sign,tag);
  assert.equal(propShade(j.s),3);
 }
});
