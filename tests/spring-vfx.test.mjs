import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import * as T from '../src/vendor/three.min.js';
import {pen} from '../src/game/ink.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {mountGardenVfx} from '../src/game/ebb/garden-vfx.js';
import {touched} from '../src/game/ebb/paint.js';
import {strokePadding} from '../src/game/ebb/strokes.js';
import {replayTheater} from './ebb-theater-replay.mjs';

const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const {cos,sin,abs,hypot,min,max,PI}=Math;
const close=(a,b,eps=1e-6)=>assert.ok(abs(a-b)<=eps,`${a} differs from ${b} by more than ${eps}`);
const clamp=x=>min(1,max(0,x));
const at=(s,strokes)=>({...s,fight:{...s.fight,strokes}});

// The historical fixtures predate the opt-in visit. Only override the view
// flag and isolate the two real marks from the simultaneous flower and dew.
function seeds(cp=old['2-plant']){
 const s=replayTheater(cp).s;
 const buds=s.fight.strokes.filter(z=>z.kind==='bud');
 assert.equal(buds.length,2);
 return at({...s,spring:true},buds);
}

// Drive the same HUD entry and pen as the game. Subtract only the ambient
// paths observed in the exact same view with its marks removed.
function hud(s,portrait=false,reduced=false){
 const [width,height,u]=portrait?[390,844,.81]:[1600,900,1.11];
 const L={w:width/u,h:height/u,u,portrait};
 const {w,theta,phi,x,z}=gardenView(s,width/height,{},s.enemies[0],reduced);
 const px=width/w,co=cos(theta),si=sin(theta);
 const project=(a,b,h=0)=>({
  x:width/2+px*((a-x)*co-(b-z)*si),
  y:height/2+px*(((a-x)*si+(b-z)*co)*sin(phi)-h*cos(phi))
 });
 const lines=[],stack=[];
 let path=[],closed=false,clips=0;
 function draw(fill){
  lines.push({fill,path,closed,clips,alpha:c.globalAlpha,
   color:fill?c.fillStyle:c.strokeStyle,width:fill?0:c.lineWidth});
 }
 const c={
  globalAlpha:1,save(){stack.push([this.globalAlpha,clips]);},
  restore(){[this.globalAlpha,clips]=stack.pop();},
  beginPath(){path=[];closed=false;},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},
  closePath(){closed=true;},clip(){clips++;},rect(){},fillRect(){},
  ellipse(x,y,rx,ry){
   for(let i=0;i<32;i++)path.push([x+cos(PI*i/16)*rx,y+sin(PI*i/16)*ry]);
   closed=true;
  },
  arc(x,y,r){this.ellipse(x,y,r,r);},
  createRadialGradient(){return {addColorStop(){}};},
  fill(){draw(true);},stroke(){draw(false);}
 };
 const d=pen({getContext:()=>c});
 function drawFrame(state){
  strokeLayer(d,state,{viewport:{scaleX:px},project},L,{reduced});
  assert.deepEqual([stack.length,clips,c.globalAlpha],[0,0,1]);
 }
 drawFrame(at(s,[]));
 const background=lines.splice(0);
 drawFrame(s);
 for(const item of background){
  const i=lines.findIndex(line=>isDeepStrictEqual(line,item));
  assert.ok(i>=0,'ambient paths changed between the two captures');
  lines.splice(i,1);
 }
 function local(mark,[a,b]){
  const center=project(mark.x,mark.y,.067);
  const dx=(a*u-center.x)/px,dy=(b*u-center.y)/(px*sin(phi));
  return [co*dx+si*dy,co*dy-si*dx];
 }
 return {lines,local,px};
}

function rim(s,z,portrait,reduced){
 const {lines,local,px}=hud(at(s,[z]),portrait,reduced);
 assert.ok(lines.length,'missing warning');
 const pad=strokePadding(s.p),R=z.r+pad;
 const points=lines[0].path.map(v=>local(z,v));
 for(const line of lines){
  assert.ok(!line.fill&&line.closed&&!line.clips,'only an unbroken outline survives actor overlap');
  assert.deepEqual(line.path,lines[0].path,'an extra path can imply a second hazard');
  assert.ok(line.alpha>.5&&line.width>0&&line.color,'warning faded while the mark was still active');
 }
 // A closed path could still trace only part of the disk. Cover the full
 // turn and probe both sides of every sample against the actual touch test.
 let turn=0;
 for(const [i,[dx,dy]]of points.entries()){
  close(hypot(dx,dy),R,1e-8);
  const [x,y]=points[(i+1)%points.length];
  turn+=Math.atan2(dx*y-dy*x,dx*x+dy*y);
  // Only the vertices lie exactly on the circle. Bound the error of each
  // chord between them in screen pixels as well.
  assert.ok((R-.5*hypot(dx+x,dy+y))*px<.2);
  const probe=d=>touched(z,{x:z.x+dx*(1+d/R),y:z.y+dy*(1+d/R)},pad);
  assert.ok(probe(-1e-6)&&!probe(1e-6));
 }
 close(abs(turn),2*PI);
 return lines.map(l=>[l.color,l.alpha]);
}

test('spring HUD follows the padded contact edge even with both actors over the seed',()=>{
 for(const cp of Object.values(old)){
  const s=seeds(cp),[z]=s.fight.strokes;
  assert.equal(z.r,1.428);close(z.r+strokePadding(s.p),1.513202);
  for(const portrait of [false,true])for(const reduced of [false,true]){
   rim(s,z,portrait,reduced);
   const near={...s,p:{...s.p,x:z.x,y:z.y,r:.44},
    enemies:[{...s.enemies[0],x:z.x,y:z.y}]};
   rim(near,z,portrait,reduced);
  }
  const base={...s,spring:false};
  const {lines,local}=hud(at(base,[z]));
  const disk=lines.find(v=>v.fill);
  assert.ok(disk,'ordinary garden still has its original painted seed');
  for(const p of disk.path)close(hypot(...local(z,p)),z.r);
 }
});

test('the HUD alone carries charge, imminent and live cues through the last harmful frame',()=>{
 const s=seeds(),[bud,other]=s.fight.strokes;
 for(const reduced of [false,true]){
  const pair=[bud,{...other,t:other.wind}];
  const alone=pair.flatMap(z=>hud(at(s,[z]),false,reduced).lines);
  assert.deepEqual(hud(at(s,pair),false,reduced).lines,alone);
  const z={...bud,wind:bud.wind*1.17,life:bud.life+bud.wind*.17};
  const signal=t=>rim(s,{...z,t},false,reduced);
  signal(0);
  const early=signal(.2*z.wind),later=signal(.64*z.wind),urgent=signal(z.wind-.05);
  assert.notDeepEqual(early,later);
  assert.notDeepEqual(later,urgent);
  assert.notDeepEqual(signal(z.wind-1e-6),signal(z.wind));
  signal(z.life-1e-6);
 }
});

function stage(){
 const root=new T.Group(),draw=mountGardenVfx({root,light:lighting({info:{}},true)});
 return (s,flags={},t=s.now)=>{
  draw(s,t,{quality:2,...flags});
  const marks=[];
  root.traverse(o=>{if(o.name==='SpringSeedGround')marks.push(o);});
  assert.ok(marks.length<=1);
  return marks[0];
 };
}

function ground(mesh,s,seeds,reduced=false){
 assert.ok(mesh?.visible,'live spring bud needs its depth-tested ground pass');
 const geo=mesh.geometry,{position,seedDisc,seedClock}=geo.attributes;
 assert.equal(geo.drawRange.count,6*seeds.length);
 assert.equal(geo.attributes.color,undefined,'do not cast into the canal mirror');
 for(const [i,z]of seeds.entries()){
  const R=z.r+strokePadding(s.p);
  const corners=new Set();
  for(let k=0;k<6;k++){
   const j=geo.index.getX(geo.drawRange.start+i*6+k);
   const x=seedDisc.getX(j),y=seedDisc.getY(j);
   close(abs(x),R);close(abs(y),R);corners.add(Math.sign(x)+','+Math.sign(y));
   close(seedDisc.getZ(j),z.r);close(seedDisc.getW(j),R);
   // Absolute world coordinates near 265 m are stored as Float32.
   close(position.getX(j),z.x+x,.000025);close(position.getZ(j),z.y+y,.000025);
   close(position.getY(j),.067);
   close(seedClock.getX(j),clamp(z.t/z.wind));
   close(seedClock.getY(j),1-clamp((z.wind-z.t)/.361));
   close(seedClock.getZ(j),Number(z.t>=z.wind));
   close(seedClock.getW(j),reduced||z.t<z.wind?0:1-clamp((z.t-z.wind)/.21));
  }
  assert.equal(corners.size,4);
 }
}

test('one main colour batch reads each seed clock independently of quality, wall time and frame gaps',()=>{
 const s=seeds(),show=stage(),[a,b]=s.fight.strokes;
 assert.equal(show({...s,spring:false}),undefined);
 const before=structuredClone(s),mesh=show(s);
 ground(mesh,s,[a,b]);
 const {geometry,material}=mesh,attrs=Object.entries(geometry.attributes);
 assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
 assert.equal(material.depthTest,true);assert.equal(material.depthWrite,false);
 assert.equal(material.transparent,true);assert.equal(material.forceSinglePass,true);
 assert.equal(material.side,T.DoubleSide);
 for(const quality of [0,1,2])for(const reduced of [false,true]){
  const f={quality,reduced};
  for(const t of [0,a.wind-.18,a.wind,a.wind+.11,a.life-1e-6,.12]){
   const first={...a,t},second={...b,t:b.wind*.34};
   const state=at(s,[first,second]);
   for(const now of [s.now,s.now+90]){
    assert.equal(show(state,f,now),mesh);
    ground(mesh,state,[first,second],reduced);
   }
   assert.equal(mesh.material,material);assert.equal(mesh.geometry,geometry);
   for(const [key,attr]of attrs)assert.equal(geometry.attributes[key],attr);
  }
 }
 assert.deepEqual(s,before);
});

test('a full ground buffer never drops the corresponding HUD warning or grows a second mesh',()=>{
 const s=seeds(),show=stage(),[z]=s.fight.strokes;
 const marks=Array.from({length:9},(_,i)=>({...z,id:z.id+i,x:z.x+i*.13}));
 const mesh=show(at(s,marks));
 ground(mesh,s,marks.slice(0,8));
 assert.equal(mesh.geometry.attributes.position.count,32);
 assert.equal(hud(at(s,marks)).lines.length,hud(at(s,[z])).lines.length*marks.length);
 assert.equal(show(s),mesh);ground(mesh,s,s.fight.strokes);
});

test('spent, veiled, skipped and retried marks clear without leaking to the old garden or a different room',()=>{
 const oldState=seeds(),show=stage();
 const s={...oldState,fx:[],shots:[],enemies:oldState.enemies.map(e=>({...e,attack:null}))};
 const [a,b]=s.fight.strokes;
 const mesh=show(s);
 const leaves=mesh.parent.getObjectByName('GardenVfx');
 assert.ok(leaves.visible);
 const clear=(state,flags)=>{
  show(state,flags);
  assert.equal(mesh.visible,false);assert.equal(mesh.geometry.drawRange.count,0);
  assert.equal(show(s),mesh);ground(mesh,s,[a,b]);
 };
 for(const off of [{hit:true},{cut:true},{t:a.life},{t:a.life+12},{veiled:a.t+.001}]){
  const mark={...a,...off};
  const one=at(s,[mark]);
  assert.equal(hud(one).lines.length,0);
  ground(show(at(s,[mark,b])),s,[b]);
  show(one);
  assert.equal(leaves.visible,false,'a spent or veiled mark still raises a red shoot');
  assert.equal(leaves.geometry.drawRange.count,0);
  assert.equal(mesh.visible,false);assert.equal(mesh.geometry.drawRange.count,0);
 }
 const revealed={...a,veiled:a.t};
 ground(show(at(s,[revealed])),s,[revealed]);rim(s,revealed);
 for(const update of [{death:1},{ending:true},{cut:{}},{run:false},{fight:{...s.fight,waiting:true}}]){
  const off={...s,...update};
  assert.equal(hud(off).lines.length,0);
  clear(off);
 }
 for(const update of [{fight:null},{id:'Petals'},{spring:false}])clear({...s,...update});
 for(const flags of [{mode:'title'},{frontGarden:true},{wardrobe:true}])clear(s,flags);
 clear(at(s,[]));
 const partner=replayTheater(old['2-plant']).s.fight.strokes.filter(z=>z.kind!=='bud');
 clear(at(s,partner));
});

test('three pool stance petals respect scene depth and never take a tell slot, even at low quality',()=>{
 const s=seeds(),boss=s.enemies[0];
 s.fight.verse={owner:boss.id,age:1.2,opened:true,lift:false};
 const root=new T.Group(),draw=mountGardenVfx({root,light:lighting({info:{}},true)});
 for(const reduced of [false,true]){
  const show=state=>draw(state,1,{mode:'play',quality:0,reduced});
  show(s);
  const mark=root.getObjectByName('SpringStance'),shots=root.getObjectByName('GardenVfx');
  assert.ok(mark.visible&&mark.material.depthTest&&!mark.material.depthWrite);
  assert.equal(mark.geometry.drawRange.count,3*96);
  const {position}=mark.geometry.attributes;
  const frame=position.array.slice();
  for(let i=0;i<position.count;i++){
   assert.ok(Number.isFinite(position.getX(i))&&Number.isFinite(position.getZ(i)));
   assert.ok(position.getY(i)>=.082&&position.getY(i)<.155);
  }
  s.fight.verse.age+=.37;show(s);
  assert.equal(isDeepStrictEqual(position.array,frame),reduced);
  const count=shots.geometry.drawRange.count;
  show({...s,fight:{...s.fight,verse:null}});
  assert.equal(shots.geometry.drawRange.count,count);
  assert.equal(mark.visible,false);
  for(const stop of [{spring:false},{death:1},{fight:null},{id:'Dewfall'}]){
   show(s);show({...s,...stop});
   assert.equal(mark.visible,false);
   assert.equal(mark.geometry.drawRange.count,0);
  }
 }
});
