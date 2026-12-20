import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {clear,tideLand,dist,ahead} from '../src/game/land.js';
import {mountTerrain} from '../src/game/terrain-stage.js';
import {islands} from '../src/game/ebb/delta.js';
import {layRookFloor,mountRook} from '../src/game/ebb/rook-set.js';
import {mountRookBastion,layRookBastion,rookBuffer} from '../src/game/ebb/rook-bastion.js';
import {mountMillYard} from '../src/game/ebb/mill-yard-set.js';
import {rookInvert} from '../src/game/ebb/rook-bastion-way.js';
import {rookRackIndices,toothX} from '../src/game/ebb/rook-ratchet.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {walkTheater,replayTheater} from './ebb-theater-replay.mjs';
import {rookBastionCheckpoint,rookBastionReplay} from './ebb-rook-bastion-replay.mjs';
import {clearanceMesh} from './surface-clearance.mjs';

const o=islands.Turret;
function studio(){
 const root=new T.Group(),mats=[],lines=[];
 const light={material(){
  const m=new T.ShaderMaterial({fragmentShader:'if(wick.w>.001){}'});
  mats.push(m);return m;
 }};
 const batch=()=>{
  const faces=[];
  return {
   facet(p){faces.push(p);},
   line(...p){lines.push(p);},
   cap(p,h){faces.push(p.map(([x,z])=>[x,h,z]));},
   bake(mat){
    const q=new T.Mesh(new T.BufferGeometry(),mat);
    q.geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(faces.length*2),2));
    q.userData.faces=faces;return q;
   }
  };
 };
 const by=name=>root.getObjectByName(name);
 const scene=mountMillYard(root,batch,light);
 const draw=(s,reduced=false,center={x:216,z:78,w:36,depth:27})=>{
  scene(s,s.played,{center,reduced});root.updateMatrixWorld(true);
 };
 return {root,by,mats,lines,batch,light,draw};
}
function vertices(q){
 return q.userData.faces.flat().map(p=>new T.Vector3(...p).applyMatrix4(q.matrixWorld));
}

test('the keyboard and grille are gone, with a submerged wheel and actual drum on the old solids',()=>{
 const {draw,by,mats}=studio(),s=rookBastionCheckpoint('inlet').state;
 draw(s);
 const wheel=by('RookScoopWheel'),drum=by('RookCableDrum'),wake=by('RookScoopWake');
 assert.equal(by('SoundingBox'),undefined);
 const count=mats.length;
 assert.notEqual(wheel.material,by('WindingBarrel').material);
 assert.equal(wheel.material.uniforms.millFoot,by('WindingBarrel').material.uniforms.millFoot);
 for(const t of [1,3.8,6.3]){
  draw({...s,played:t});
  assert.equal(by('RookLineShaft').rotation.z,drum.rotation.z);
  const ys=vertices(wheel).map(p=>p.y);
  assert.ok(Math.min(...ys)<-1.14&&Math.max(...ys)>5);
  for(const q of [wheel,drum,by('RookSluiceSeat'),by('RookLowShoulder')]){
   for(const {x,y:h,z:y} of vertices(q)){
    if(h<=.091||h>=2.68)continue;
    assert.ok(!tideLand.support({x,y},.377,{floor:rookInvert(y,x)}),[q.name,x,h,y]);
   }
  }
 }
 assert.ok(wake.visible);
 const angles=()=>[wheel.rotation.z,drum.rotation.z,by('RookLineShaft').rotation.z];
 const before=angles();
 draw({...s,played:7.4});assert.notDeepEqual(angles(),before);
 draw(s,true);const still=angles();
 draw({...s,played:18.72},true);assert.deepEqual(angles(),still);
 const won=rookBastionCheckpoint('won').state;
 draw(won);const settled=angles();
 assert.ok(!wake.visible);assert.notDeepEqual(settled,still);
 draw({...won,played:77.5});assert.deepEqual(angles(),settled);
 draw(s,false,{x:200,z:0,w:22,depth:7});
 assert.ok(!wheel.parent.visible);
 draw(s);assert.ok(wheel.parent.visible&&wake.visible);
 assert.equal(by('RookScoopWheel'),wheel);assert.equal(mats.length,count);
});

test('from both ends a traveller passes under a turning axle, with the two piers on old solid ground',()=>{
 const {draw,by}=studio(),j=rookBastionReplay('throat'),s=j.s;
 draw(s);
 const arch=by('RookTransmission'),shaft=by('RookLineShaft');
 assert.ok(Math.abs(rookBastionCheckpoint('arch').state.p.x-214.61)<.04);
 assert.equal(arch.material.uniforms.millFoot,by('WindingBarrel').material.uniforms.millFoot);
 const mesh=clearanceMesh();
 for(const q of [arch,shaft]){
  for(const face of q.userData.faces){
   const world=face.map(p=>new T.Vector3(...p).applyMatrix4(q.matrixWorld).toArray());
   mesh.facet(world,null,true);
  }
 }
 let overhead=0;
 for(let z=62.06;z<=77.32;z+=.118)for(let x=213.14;x<217.26;x+=.117){
  const heights=mesh.heights(x,z);
  if(!heights.length||!tideLand.support({x,y:z},.377,{floor:0}))continue;
  assert.ok(Math.min(...heights)>2.8,[x,z,heights]);
  overhead++;
 }
 assert.ok(overhead>490);
 const start=structuredClone(s.p),old=structuredClone(s.tide.arc);
 for(const x of [-1,1]){
  for(let n=0;n<116;n++){
   j.step({x,y:0});
   assert.equal(s.p.floor,0);
   assert.ok(!s.fight&&!s.cut&&!s.panel&&!s.death);
   if(Math.abs(s.p.x-214.61)<.124){
    draw(s);
    assert.ok(mesh.heights(s.p.x,s.p.y).some(h=>h>3&&h<4));
    assert.equal(arch.material.uniforms.millFoot.value.x,s.p.x);
   }
  }
  if(x<0)assert.ok(s.p.x<212.3);
 }
 assert.ok(dist(start,s.p)<.08);assert.deepEqual(s.tide.arc,old);
 assert.ok(validCheckpoint(checkpoint(s)));
});

test('a wet bend keeps its own timber and reuses the original terrain batch across folded and distant views',()=>{
 const {root,batch,light,draw,by,mats}=studio(),s=rookBastionReplay('sump').s;
 const ground=mountTerrain(root,batch,light);
 const bend={x:217,z:89.6,w:29,depth:16},away={x:329,z:58,w:19,depth:12};
 const visit=(center,fold=false)=>{
  ground(s,{center},true,fold);
  draw(s,false,center);
 };
 visit(bend);
 const tow=by('Street · 车底沟'),high=by('Street · 回声水院');
 const wheel=by('RookScoopWheel');
 assert.equal(tow.material,high.material);
 assert.notEqual(tow.material,wheel.material);
 assert.ok(tow.material.fragmentShader.includes('if(towpath)'));
 const skins=q=>[...new Set(q.geometry.attributes.uv.array.filter((v,k)=>k%2===0))];
 assert.deepEqual(skins(tow),[Math.fround(.628)]);
 assert.deepEqual(skins(high),[Math.fround(.571)]);
 assert.equal(by('RookTowpath'),undefined);
 visit(away);assert.ok(!tow.visible&&!wheel.parent.visible);
 const count=mats.length,n=root.children.length;
 for(let k=0;k<120;k++){
  visit(bend);assert.ok(tow.visible&&wheel.parent.visible);
  visit(bend,true);assert.equal(tow.visible,false);
  visit(away);assert.ok(!tow.visible&&!wheel.parent.visible);
 }
 visit(bend);
 assert.equal(by('Street · 车底沟'),tow);
 assert.equal(by('RookScoopWheel'),wheel);
 assert.equal(mats.length,count);assert.equal(root.children.length,n);
 assert.deepEqual(skins(high),[Math.fround(.571)]);
});

test('the low-bank treadles move four and three real pawls across the water and do not mark a puzzle solved',()=>{
 const {draw,by}=studio(),j=rookBastionReplay('bend');
 const a=structuredClone(j.s.tide.arc);
 const ranks=()=>[1,2].map(i=>by('RookPawlRank'+i).position.y);
 const stamps=k=>{
  const rank=by('RookPawlRank'+k);
  return rank.userData.faces.filter(f=>f.every(([,h,z])=>z===86.84&&h+rank.position.y>.145)).length;
 };
 draw(j.s);assert.deepEqual(ranks(),[0,0]);
 assert.equal(stamps(1)+stamps(2),0);
 for(const k of [1,2]){
  walkTheater(j,[[k===1?216.38:220.67,89.6]]);
  const before=checkpoint(j.s);
  draw(j.s);
  assert.deepEqual(ranks(),k===1?[.476,0]:[0,.476]);
  assert.equal(stamps(k),rookRackIndices(k).length*k);
  assert.equal(stamps(3-k),0);
  const teeth=vertices(by('RookPawlRank'+k));
  for(let i=0;i<7;i++){
   const x=214.48+toothX(i);
   assert.equal(teeth.some(q=>Math.abs(q.x-x)<.37&&q.y>.5),rookRackIndices(k).includes(i));
  }
  assert.ok(by('RookTreadle'+k).position.y<-.035);
  assert.deepEqual(checkpoint(j.s).state,before.state);assert.ok(validCheckpoint(before));
  draw(replayTheater(before).s,true);
  assert.equal(ranks()[k-1],.476);
  draw(rookBastionReplay(k===1?'firstPad':'lastPad').s);
  assert.equal(ranks()[k-1],.476);
 }
 walkTheater(j,[[223.31,90.18]]);
 draw(j.s);assert.deepEqual(ranks(),[0,0]);assert.deepEqual(j.s.tide.arc,a);
 assert.equal(stamps(1)+stamps(2),0);
});

test('the inherited narrow rail offsets survive the continuous timber cover over the old tongue',()=>{
 const {batch,lines,light}=studio(),old=[];
 layRookFloor(o,{line(...q){old.push(q);},cap(){}});
 const lid=layRookBastion(o,batch(),light,layRookFloor);
 assert.ok(lid.material.uniforms.printGain.value>0&&lid.material.uniforms.printGain.value<.3);
 assert.deepEqual(lid.userData.faces[0],o.edge.map(([x,y])=>[x,.042,y]));
 assert.equal(old.length,lines.length);assert.ok(old.length>=8);
 for(const [i,row] of old.entries()){
  assert.deepEqual(lines[i].slice(0,3),row.slice(0,3));
  assert.equal(lines[i][5],row[5]);assert.ok(lines[i][3]>.042&&lines[i][3]<.073);
 }
});

test('only the next blocked 8 cm of a committed charge move a shoe, then the shoulder yields through recovery',()=>{
 const {root,batch,light,by}=studio(),knob=new T.Group();
 const existing=mountRook(o,()=>({getObjectByName:()=>knob}));
 const draw=mountRookBastion(o,root,batch,light,existing);
 const seats=()=>o.props.map((_,i)=>by('RookBrakeShoe'+i).position.toArray());
 const rail=rookBastionReplay('rail').s;
 draw(rail);const reset=seats();
 const pressure=by('RookBrakeBeds').material.uniforms.rookPressure.value;
 assert.equal(pressure.z,0);
 assert.ok(knob.rotation.x>0);
 const j=rookBastionReplay('wind'),s=j.s,e=s.enemies[0],a=e.attack;
 assert.equal(a.id,'turretMarch');
 const end=ahead(a.origin,a.a,a.reach),past=ahead(a.origin,a.a,a.reach+.08);
 assert.ok(clear(end,e.r,o.id)&&!clear(past,e.r,o.id));
 const hit=rookBuffer(o,s);
 assert.ok(hit&&hit.load>.68);
 const [x,z,r]=o.props[hit.index];
 assert.ok(dist(past,{x:o.x+x,y:o.y+z})<e.r+r);
 const before=checkpoint(s);draw(s);
 const loaded=seats();
 assert.ok(pressure.z>.3);
 assert.equal(pressure.x,o.x+loaded[hit.index][0]);assert.equal(pressure.y,o.y+loaded[hit.index][2]);
 const hinge=i=>by('RookBrakeShoe'+i).rotation.z;
 for(let k=0;k<reset.length;k++){
  if(k===hit.index)assert.ok(loaded[k][1]>reset[k][1]+.092&&hinge(k)>.143);
  else{assert.deepEqual(loaded[k],reset[k]);assert.equal(hinge(k),0);}
 }
 assert.deepEqual(checkpoint(s).state,before.state);
 const impact=rookBastionReplay('brake');
 draw(impact.s,true);const quiet=seats(),dim=pressure.toArray();
 for(let k=0;k<18;k++)impact.step({});
 draw(impact.s,true);assert.deepEqual(seats(),quiet);assert.deepEqual(pressure.toArray(),dim);
 draw(impact.s);
 assert.ok(rookBuffer(o,impact.s).impact>.93&&seats()[hit.index][1]<reset[hit.index][1]);
 assert.ok(hinge(hit.index)<-.1&&pressure.z>.83);
 for(let k=0;k<60;k++)impact.step({});
 draw(impact.s);assert.deepEqual(seats(),reset);assert.equal(rookBuffer(o,impact.s),null);
 assert.equal(pressure.z,0);
 const change=edit=>{
  const q=structuredClone(s);
  edit(q,q.enemies[0]);assert.equal(rookBuffer(o,q),null);
  draw(s);assert.ok(pressure.z>.3);
  draw(q);assert.deepEqual(seats(),reset);assert.equal(pressure.z,0);assert.equal(hinge(hit.index),0);
 };
 change(q=>delete q.fight.rookRails);
 change((q,e)=>e.attack=null);
 change((q,e)=>e.attack.a+=.123);
 change((q,e)=>e.attack.reach-=.26);
 change((q,e)=>e.attack.locked=false);
 change((q,e)=>e.attack.reach=11.643);
 change((q,e)=>{e.attack.stage='recover';e.attack.left=e.attack.recovery-.08;});
 draw(rookBastionReplay('won').s);assert.deepEqual(seats(),reset);
 assert.equal(knob.rotation.x,0);
});

test('an inherited diagonal battle never arms a new brake or changes its saved march',
 {skip:!process.env.EAVES_FIXTURE},()=>{
 const file=process.env.EAVES_FIXTURE+'/117-base-Turret-field.json';
 const old=JSON.parse(readFileSync(file,'utf8')),j=replayTheater(old);
 for(let i=0;i<240;i++){
  assert.equal(rookBuffer(o,j.s),null);j.step({});
 }
 assert.ok(validCheckpoint(checkpoint(j.s)));assert.ok(!j.s.fight?.rookRails);
});
