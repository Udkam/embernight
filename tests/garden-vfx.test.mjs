import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {gesture} from '../src/game/anticipation.js';
import {pen} from '../src/game/ink.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {turnToThree} from '../src/game/swordsman.js';
import {areas} from '../src/game/land.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {mountGardenVfx} from '../src/game/ebb/garden-vfx.js';
import {gardenFront,visitGarden} from '../src/game/ebb/garden-visit.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {paintOrchard,paintOrchardDew,petals} from '../src/game/ebb/aurora-bloom.js';
import {mountAuroraBloom} from '../src/game/ebb/aurora-bloom-set.js';
import {mountGraftedShoot,graftBreak} from '../src/game/ebb/aurora-shoot.js';
import {graftKind,graftTip,graftCenter} from '../src/game/ebb/grafted-bud.js';
import {touched,penAngle} from '../src/game/ebb/paint.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {dawnCheckpoint} from './ebb-aurora-walk.mjs';

const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const parts=Object.fromEntries(glb.scene.children.map(o=>[o.name,o]));
const light=lighting({info:{}});
const wait=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
function stage(){
 const scene=new T.Scene(),root=new T.Group();
 scene.add(root);
 const draw=mountGardenVfx({root,light,parts});
 const show=(s,f={},t=s.now)=>{
  draw(s,t,{quality:2,...f});
  return root.getObjectByName('GardenVfx');
 };
 return {scene,root,show};
}
const slots=m=>m.geometry.drawRange.count/96;
const points=m=>m.geometry.attributes.position.array.slice(0,slots(m)*27*3);
function eachVertex(m,check){
 const p=points(m);
 assert.ok(m.visible&&p.length>0);
 for(let i=0;i<p.length;i+=3)check(p[i],p[i+2],p[i+1],Math.floor(i/81));
}
function isolated(s,strokes=[],attack=null){
 return {...s,enemies:[{...s.enemies[0],attack}],shots:[],fx:[],fight:{...s.fight,strokes}};
}

test('local fireflies, real footfalls and a quiet title share one bounded, depth-tested colour pass',()=>{
 const j=visitGarden(214),s=j.s,{root,show}=stage(),m=show(s);
 const geo=m.geometry,positions=geo.attributes.position;
 assert.equal(m.layers.mask,1<<paintOnlyLayer);
 assert.equal(geo.attributes.color,undefined,'not collected by the canal mirror');
 assert.equal(m.material.depthWrite,false);assert.equal(m.material.depthTest,true);
 assert.equal(m.material.forceSinglePass,true);assert.equal(m.material.blending,T.NormalBlending);
 assert.equal(m.material.uniforms.hero.value.w,1);
 const base=slots(m);
 wait(j,8,{y:-1});
 const step=s.fx.find(f=>f.kind==='dust');
 assert.ok(step&&step.t>0);
 const before=structuredClone(s);
 assert.ok(slots(show(s))>base);
 assert.deepEqual(s,before);
 const walk=points(m);
 assert.deepEqual(points(show(s)),walk);
 const quiet=points(show(s,{reduced:true}));
 assert.deepEqual(points(show(s,{reduced:true},500)),quiet);
 wait(j,38);assert.equal(slots(show(s)),base);
 const title=gardenFront();
 assert.equal(show(title,{frontGarden:true}).material.uniforms.hero.value.w,0);
 const a=points(m);assert.notDeepEqual(points(show(title,{frontGarden:true},9)),a);
 // Two broken wavelets, two bowed sheets of water and three drops.
 const wet={...step,x:265,y:-139,floor:0,t:.13};
 const dry=slots(show(title));
 assert.equal(slots(show({...title,fx:[wet]})),dry+7);
 for(const i of [dry+1,dry+3]){
  const h=k=>positions.getY(i*27+k);
  assert.ok(h(13)>.56&&h(13)>h(25)+.26&&h(13)>h(1)+.41);
 }
 const reduced=points(show(title,{reduced:true}));
 assert.deepEqual(points(show({...title,fx:[wet]},{reduced:true})),reduced);
 assert.equal(slots(show({...title,fx:[wet]},{frontGarden:true})),dry);
 assert.equal(slots(show({...title,fx:[{...wet,floor:1}]})),dry+3);
 for(const [quality,cap]of [20,36,48].entries()){
  show({...title,fx:Array(168).fill(wet)},{quality});
  assert.equal(slots(m),cap);assert.equal(geo.drawRange.count/3,32*cap);
  assert.equal(geo.attributes.position,positions);
  assert.equal(root.children.length,1);
 }
 for(const hide of [{fight:{}},{death:1},{cut:{}},{ending:true},{id:'Dust'}]){
  assert.equal(show({...s,...hide}).visible,false);assert.equal(slots(m),0);
 }
 assert.equal(slots(show(s)),base);
});

test('a live five or seven moves exactly with the old hit shape and leaves both apertures clear',()=>{
 const {show}=stage(),models=[];
 const buds=mountAuroraBloom(areas.Aurora,id=>{
  const item=parts[id].clone(true);models.push(item);return item;
 });
 for(const cp of Object.values(old)){
  const j=replayTheater(cp),s=j.s,prior=checkpoint(s);
  const flower=s.fight.strokes.find(z=>z.kind==='flower');
  for(const t of [0,.19,flower.wind-.01,flower.wind,flower.wind+.6,flower.life-.001]){
   const z={...flower,t},one=isolated(s,[z]),{phi}=gardenView(s,16/9,{},s.enemies[0]);
   for(const f of [{quality:0},{quality:2},{reduced:true}]){
    const m=show(one,f);
    let peak=0;
    eachVertex(m,(x,y,h)=>{
     assert.ok(touched(z,{x,y},0),'raised vein escaped the real bloom');
     // Also project the crest back down onto the HUD floor at the battle
     // angle. A world-space test alone would miss a tall overlapping tip.
     assert.ok(touched(z,{x,y:y-(h-.067)/Math.tan(phi)},0),'crest obscured a gap');
     assert.ok(h>=.06&&h<.62);peak=Math.max(peak,h);
    });
    if(t===z.wind&&f.quality===2)assert.ok(peak>.56);
    if(f.reduced||t<z.wind)assert.ok(peak<.4);
    if(f.reduced||f.quality===0)assert.ok(slots(m)<=z.lobes);
    const first=m.geometry.attributes.position;
    const bearing=Math.atan2(first.getZ(0)-z.y,first.getX(0)-z.x);
    assert.ok(Math.abs(Math.sin((bearing-penAngle(z))*z.lobes*.5))<.0002);
   }
   const paths=[],d={shape:(v,c)=>paths.push({v,c}),circle(){}};
   paintOrchard(d,z,(x,y)=>[x,y],Math.min(1,t/z.wind),t>=z.wind,2);
   assert.equal(paths.filter(p=>p.c).length,z.lobes);
   const ribs=paths.filter(p=>p.v.length===11);
   assert.equal(ribs.length,z.lobes*(z.lobes===7?4:2));
   for(let k=0;k<ribs.length;k+=2)assert.deepEqual(ribs[k].v,ribs[k+1].v);
   for(const {v}of paths)for(const [x,y]of v){
    const r=Math.hypot(x,y);
    assert.ok(r>=z.hole-1e-6);
    if(Math.abs(r-z.hole)>1e-6)assert.ok(r<=petals(z,Math.atan2(y,x))+1e-6);
   }
   buds(one,{quality:2});assert.ok(models.some(m=>m.visible));
   buds(one,{quality:0});assert.ok(models.every(m=>!m.visible));
  }
  for(const off of [{hit:true},{cut:true},{t:flower.life}]){
   const one=isolated(s,[{...flower,...off}]);
   assert.equal(show(one).visible,false);
   buds(one,{quality:2});assert.ok(models.every(m=>!m.visible));
  }
  assert.deepEqual(checkpoint(s).state,prior.state);assert.ok(validCheckpoint(prior));
 }
});

// Trace the real pen and strokeLayer. The shared fade and face clips are
// outside paintOrchard, so a bare path spy cannot catch an invisible opener.
function tracePetals(s,z,reduced=false){
 const {phi,w}=gardenView(s,16/9,{},s.enemies[0]),scale=1440/w;
 const view={viewport:{scaleX:scale},project:(x,y,h=0)=>({
  x:720+(x-z.x)*scale,y:405+((y-z.y)*Math.sin(phi)-h*Math.cos(phi))*scale
 })};
 const stack=[],fills=[],lines=[],clips=[];
 let path=[],depth=0;
 const c={
  globalAlpha:1,save(){stack.push([this.globalAlpha,depth]);},
  restore(){[this.globalAlpha,depth]=stack.pop();},
  beginPath(){path=[];},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},
  rect(){},ellipse(){},arc(){},closePath(){},fillRect(){},
  createRadialGradient(){return {addColorStop(){}};},
  clip(){clips.push(path);depth++;},
  fill(){if(this.fillStyle.stops)fills.push({path,depth,alpha:this.globalAlpha,dye:this.fillStyle});},
  stroke(){if(depth>=3)lines.push({path,width:this.lineWidth,dye:this.strokeStyle});},
  createLinearGradient(...ends){
   return {ends,stops:[],addColorStop(u,dye){assert.ok(u>=0&&u<=1);this.stops.push([u,dye]);}};
  }
 };
 strokeLayer(pen({getContext:()=>c}),isolated(s,[z]),view,{w:1440,h:810,u:1},{reduced});
 assert.deepEqual([stack.length,depth,c.globalAlpha],[0,0,1]);
 for(const ink of fills){
  assert.equal(ink.depth,2,'both actors are already clipped out');
  assert.ok(clips.includes(ink.path),'the inset and broad edge must use the same filled silhouette');
  assert.ok(ink.alpha>=.78);
 }
 return {fills,tips:lines.filter(l=>l.path.length===7&&l.dye?.stops)};
}

test('the opener, 42 ms capture, impact and final live frame keep distinct, clipped petals',()=>{
 for(const cp of Object.values(old)){
  const s=replayTheater(cp).s,z=s.fight.strokes.find(v=>v.kind==='flower');
  const at=t=>tracePetals(s,{...z,t},t===0);
  let last=0;
  for(const t of [0,5/120,z.wind*.63,z.wind]){
   const {fills,tips}=at(t);
   assert.equal(fills.length,z.lobes);assert.equal(tips.length,z.lobes);
   for(const [i,{dye}]of fills.entries()){
    const tip=tips[i],end=tip.path[3];
    assert.ok(Math.hypot(end[0]-dye.ends[2],end[1]-dye.ends[3])<1e-5);
    assert.ok(tip.width>=5.8);
    assert.ok(dye.stops.every(([,color])=>parseInt(color.slice(-2),16)>=85));
   }
   const crest=fills[0].dye.stops[2][0];
   assert.ok(crest>last);last=crest;
  }
  assert.ok(at(z.wind).tips[0].width>at(z.wind+.4).tips[0].width+4);
  assert.equal(at(z.life-.001).fills.length,z.lobes);
  for(const off of [{hit:true},{cut:true},{t:z.life}]){
   const gone=tracePetals(s,{...z,...off});
   assert.equal(gone.fills.length+gone.tips.length,0);
  }
 }
});

test('two seed beds keep their true radius, while the delayed white circle survives a spent bloom',()=>{
 const {show}=stage(),s=replayTheater(old['2-plant']).s;
 const dew=s.fight.strokes.find(v=>v.kind==='dew');
 for(const mark of s.fight.strokes.filter(v=>v.kind==='bud'||v.kind==='dew')){
  for(const t of [mark.wind-.25,mark.wind,mark.life-.001]){
   const z={...mark,t},one=isolated(s,[z]);
   const m=show(one);
   eachVertex(m,(x,y)=>assert.ok(touched(z,{x,y},0)));
   if(z.kind==='dew'&&t===z.wind){
    const pos=m.geometry.attributes.position;
    assert.ok(pos.getY(13)>pos.getY(25)+.14,'raised impact crown');
   }
   const rings=[],d={shape:p=>rings.push(p)};
   const paint=()=>{
    if(z.kind==='bud')assert.ok(paintOrchard(d,z,(x,y)=>[x,y],z.t/z.wind,z.t>=z.wind,2));
    else paintOrchardDew(d,z,v=>[v.x-z.x,v.y-z.y],Math.min(1,z.t/z.wind),t>=z.wind);
   };
   paint();assert.ok(rings[0].every(v=>Math.abs(Math.hypot(...v)-z.r)<1e-6));
   rings.length=0;z.hit=true;paint();assert.equal(rings.length,0);
   assert.equal(slots(show(one)),0);
  }
 }
 const fall={...dew,t:dew.wind-.22};
 const alone=points(show(isolated(s,[fall])));
 assert.deepEqual(points(show(isolated(s,[{...s.fight.strokes.find(v=>v.kind==='flower'),hit:true},fall]))),alone);
});

test('the recorded perfect guard opens above a shallow splash and ends with the real contact',()=>{
 const s=replayTheater(old['2-plant']).s,{show}=stage();
 const hit=s.fx.find(v=>v.kind==='parry'&&v.perfect);
 assert.ok(hit);
 const one={...isolated(s),fx:[hit]},m=show(one);
 assert.equal(slots(m),10);
 const pos=m.geometry.attributes.position;
 assert.ok(pos.getY(27+13)>.45,'water bows up below the contact');
 assert.ok(pos.getY(27*4+13)>hit.height+.45,'guard glint is above the blade');
 const dry={...one,fx:[{...hit,x:275}]};
 assert.equal(slots(show(dry)),6);
 assert.equal(slots(show(one,{quality:0})),2);
 const quiet=points(show(one,{reduced:true}));
 const late=t=>({...one,fx:[{...hit,t}]});
 assert.deepEqual(points(show(late(.4),{reduced:true})),quiet);
 assert.equal(slots(show(late(hit.time))),0);
});

test('the cupped hand and hook meet their actual posed joints, and a real release follows only hostile shots',()=>{
 const {scene,show}=stage(),root=parts.Orchardist.clone(true),joints={};
 root.visible=true;scene.add(root);root.traverse(q=>joints[q.name]=q);
 function checkHand(j,id){
  const e=j.s.enemies[0],a=e.attack;
  assert.equal(a.id,id);assert.equal(a.stage,'wind');
  root.position.set(e.x,e.z+.023,e.y);root.scale.setScalar(e.size);
  root.rotation.set(0,turnToThree(e.a),0,'YXZ');
  poseLow(e,{root,parts:joints},e.age,gesture(e),0,0,0,false);
  root.updateMatrixWorld(true);
  const {tip}=lowerSocket(e,joints,(q,x,y,z)=>q.localToWorld(new T.Vector3(x,y,z)));
  const one=isolated(j.s,[],a),m=show(one);
  assert.equal(slots(m),5);
  for(let i=0;i<slots(m);i++){
   const v=new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,27*i+26);
   assert.ok(v.distanceTo(tip)<.0001);
  }
  const frozen=points(m);
  assert.deepEqual(points(show(one,{},j.s.now+17)),frozen,'hit stop advances no charge');
  assert.equal(slots(show(one,{quality:0})),3);
  assert.equal(slots(show(one,{reduced:true})),2);
  if(id==='prune')for(const ratio of [16/9,9/16])for(const reduced of [false,true]){
   const {phi}=gardenView(j.s,ratio,{},e),p=j.s.p;
   const m=show(one,{phi,reduced}),pos=m.geometry.attributes.position,ink=m.geometry.attributes.pigment;
   let visible=0,gold=0;
   for(let i=0;i<slots(m)*27;i++){
    const x=pos.getX(i)-p.x,y=pos.getZ(i)-p.y,h=pos.getY(i)-p.z-p.floor-1.15;
    const v=Math.abs(y*Math.sin(phi)-h*Math.cos(phi));
    if(Math.hypot(x,Math.max(0,v-.77*Math.cos(phi)))>.81&&ink.getW(i)>.5){
     visible++;
     if(ink.getY(i)>.9)gold++;
    }
   }
   assert.ok(visible>=8,'the high hook passed behind the coat and lost the whole tell');
   if(a.cue)assert.ok(gold>0,'the guard cue needs a visible gold ridge');
  }
  const live={...a,stage:'live',live:0,contact:false};
  assert.equal(slots(show(isolated(j.s,[],live))),5);
  assert.equal(slots(show(isolated(j.s,[],{...live,contact:true}))),0);
 }
 const first=replayTheater(old['1-plant']);
 wait(first,302);checkHand(first,'sow');
 wait(first,17);
 const s=first.s;
 assert.equal(s.enemies[0].attack.stage,'live');assert.equal(s.shots.length,7);
 const flight={...isolated(s),shots:s.shots},m=show(flight);
 assert.equal(slots(m),14);
 eachVertex(m,(x,y,h,i)=>{
  const v=s.shots[Math.floor(i/2)],dx=x-v.x,dy=y-v.y;
  const run=dx*Math.cos(v.a)+dy*Math.sin(v.a);
  assert.ok(run<.0001&&run>=-v.t*v.speed-.0001);
  assert.ok(Math.abs(dx*Math.sin(v.a)-dy*Math.cos(v.a))<v.r);
 });
 assert.equal(slots(show(flight,{quality:0})),7);
 assert.equal(slots(show(flight,{reduced:true})),0);
 for(const off of [{ally:true},{dead:true},{owner:-1}]){
  assert.equal(slots(show({...flight,shots:s.shots.map(v=>({...v,...off}))})),0);
 }
 const second=replayTheater(old['2-plant']);
 wait(second,290);checkHand(second,'gild');
 wait(second,257);checkHand(second,'prune');
 assert.ok(Math.abs(second.s.enemies[0].attack.winded-4/120)<.00001);
 wait(second,43);checkHand(second,'prune');
 wait(second,20);checkHand(second,'prune');assert.ok(second.s.enemies[0].attack.cue);
 wait(second,59);
 const recover=()=>{
  const a=second.s.enemies[0].attack;
  assert.equal(a.stage,'recover');return slots(show(isolated(second.s,[],a)));
 };
 assert.equal(recover(),0,'the second sweep is still due');
 wait(second,56);checkHand(second,'bough');
 wait(second,95);assert.equal(recover(),2,'real end of the pair');
 wait(second,100);assert.equal(second.s.enemies[0].attack,null);
 assert.equal(slots(show(isolated(second.s))),0);
});

// The same normal route and input as ebb-graft144, held entirely in memory
// when the optional local archive is not mounted in this worktree.
function planting(){
 const name='144-orchard-natural';
 if(existsSync(process.env.EAVES_FIXTURE+'/'+name+'.json'))return dawnCheckpoint(name);
 const key='Aurora-world';
 const road=passage({seed:214,order:[5],rim:true,slots:[0,1,2,3,4,5],collect:false,
  finish:false,stop:key,snap:[key]});
 const j=replayTheater(road.images.find(k=>k[0]===key)[1]),s=j.s;
 for(let i=0;i<2850&&s.fight&&!s.death;i++){
  if(s.p.hp<72&&s.p.flasks&&!s.p.healCD)j.press('heal');
  const x=areas.Aurora.x-s.p.x,y=areas.Aurora.y-6-s.p.y,l=Math.hypot(x,y);
  j.step(l>.31?{x:x/l,y:y/l}:{});
  if(s.fight?.strokes.some(z=>z.kind===graftKind))return checkpoint(s);
 }
 assert.fail('the ordinary input route did not reach a graft');
}
function batch(){
 const vertices=[];
 return {facet(face){
  for(let i=2;i<face.length;i++)vertices.push(...face[0],...face[i-1],...face[i]);
 },bake(mat){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  return new T.Mesh(g,mat);
 }};
}

test('last-frame light cut, uncancelled strike, retry and safe sidestep reset the real shoot and its splinters',()=>{
 const cp=planting(),{show}=stage(),group=new T.Group();
 assert.ok(validCheckpoint(cp));
 const plant=mountGraftedShoot(areas.Aurora,batch,light.material(),group);
 const base=group.getObjectByName('PlantedGraft'),first=base.getObjectByName('FirstLeaf');
 const root=base.getObjectByName('GraftTaproot');
 const opening=replayTheater(cp).s,graft=opening.fight.strokes.find(v=>v.kind===graftKind);
 const highlight=t=>show(isolated(opening,[{...graft,t,verbThrown:true}]));
 const lit=highlight(graft.wind-.039);
 assert.equal(slots(lit),2);
 const pointsAt=lit.geometry.attributes.position;
 for(const i of [26,53])assert.ok(Math.hypot(pointsAt.getX(i)-graft.x,pointsAt.getZ(i)-graft.y)<.0001);
 assert.equal(slots(highlight(graft.wind-.038)),0);
 for(const at of [143,144]){
  const j=replayTheater(cp),s=j.s,z=s.fight.strokes.find(v=>v.kind===graftKind);
  plant(s,{});assert.ok(first.visible);assert.ok(show(s).visible);
  wait(j,at);j.step({light:true});wait(j,150-at);plant(s,{});
  assert.equal(z.cut,at===143);assert.equal(s.fx.some(graftBreak),z.cut);
  if(z.cut){
   const split=points(show(s));assert.ok(split.length);
   wait(j,13);plant(s,{});assert.ok(first.position.z<-.24&&!root.visible);
   const mask=points(show(s));assert.notDeepEqual(mask,split);
   const recovery=slots(show({...s,fx:[]},{reduced:true}));
   assert.equal(recovery,2);
   assert.equal(slots(show(s,{reduced:true})),recovery+2);
   wait(j,55);plant(s,{});assert.equal(base.visible,false);
   assert.ok(!s.fx.some(graftBreak)&&s.p.hp===cp.state.p.hp);
  }else{
   wait(j,5);plant(s,{});assert.ok(!first.visible);
   wait(j,46);plant(s,{});assert.ok(s.death&&!base.visible);
   assert.equal(slots(show(s)),0);
   wait(j,312);assert.equal(s.panel.items[0].key,'again');
   j.press('accept');plant(j.s,{});show(j.s);
   assert.ok(j.s.p.hp>0&&!base.visible&&!j.s.fx.some(graftBreak));
  }
 }
 for(const reduced of [false,true]){
  const j=replayTheater(cp),s=j.s,z=s.fight.strokes.find(v=>v.kind===graftKind);
  const angle=z.a-z.graftSide*Math.PI*.5;
  wait(j,46,{x:Math.cos(angle),y:Math.sin(angle)});wait(j,144);
  plant(s,{reduced});assert.ok(root.visible&&!first.visible);
  const p=root.geometry.attributes.position;
  let end=0;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i);
   assert.ok(Math.abs(p.getZ(i)-graftCenter(z,x))<=z.r);
   end=Math.max(end,x);
  }
  assert.ok(Math.abs(end-graftTip(z))<1e-5);
  wait(j,110);plant(s,{reduced});
  assert.ok(!z.hit&&!z.cut&&!base.visible);
 }
});
