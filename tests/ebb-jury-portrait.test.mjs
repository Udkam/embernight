import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {hud,displayedNotice} from '../src/game/hud.js';
import {combatArt} from '../src/game/warnings.js';
import {checkpoint} from '../src/game/tide/record.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {pen} from '../src/game/ink.js';
import {areas} from '../src/game/land.js';
import {juryFrame} from '../src/game/ebb/backstage.js';
import {jurySource,litCast,juryHint} from '../src/game/ebb/jury-mask.js';
import {shelterInk} from '../src/game/ebb/jury-sight.js';
import {lowLamp,maskTrip,hoodTrip,juryArchive,juryArchiveOptions} from './ebb-jury-replay.mjs';
// Only the ink calls are recorded. World projection, pen sizing, captions, touch
// hit regions and combat art all run through their normal production paths.
globalThis.window={devicePixelRatio:1};globalThis.Path2D=class {};
const stencil=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(384*384*4)})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>stencil})};
function camera(s,width,height,touch){
 const z=s.fight.strokes.find(litCast),beacon=z?.juryLamp!=null||z?.juryMask?jurySource(z):null;
 const ratio=width/height,f=juryFrame(areas.Judges,s.p,s.enemies[0],ratio,ratio<.928?beacon:null);
 const w=f.w*(touch&&ratio>=.928?1.031:1),h=w/ratio,at=f.z+(touch?(ratio<.928?1.853:.094):-.381),y=.675+(s.p.floor||0);
 const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,128);
 cam.position.set(f.x,y+32*Math.sin(f.phi),at+32*Math.cos(f.phi));
 cam.lookAt(f.x,y,at);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 let count=0;
 const scaleX=width/w;
 return {viewport:{width,height,scaleX,scaleY:scaleX*Math.sin(f.phi),yaw:0,tilt:f.phi},get points(){return count;},
 project(x,y,z=0){
  assert.ok(Number.isFinite(x+y+z));
  count++;
  const p=new T.Vector3(x,z,y).project(cam);
  return {x:(p.x+1)*width*.5,y:(1-p.y)*height*.5};
 }};
}
function render(s,touch,portrait=true){
 const width=portrait?390:1280,height=portrait?844:720;
 const view=camera(s,width,height,touch);
 const stack=[],boxes=[],lines=[];
 let clips=0,transform=[1,0,0];
 const gradient=()=>({addColorStop(){}});
 const c=new Proxy({
  globalAlpha:1,font:'15px',save(){stack.push([this.globalAlpha,transform]);},
  restore(){[this.globalAlpha,transform]=stack.pop();},
  translate(x,y){const [k,a,b]=transform;transform=[k,a+x*k,b+y*k];},
  scale(x,y){const [k,a,b]=transform;transform=[x*k,a,b];},
  clip(kind){if(kind==='evenodd')clips++;},
  createRadialGradient:gradient,createLinearGradient:gradient,
  measureText(text){return {width:Array.from(String(text)).length*Number(this.font.match(/([\d.]+)px/)[1])};},
  fillText(str,x,y,n){
   const r=this.measureText(str||' ').width/(str.length||1),span=Math.min(this.measureText(str).width,n||2048);
   const dx=this.textAlign==='left'?span*.5:this.textAlign==='right'?-span*.5:0;
   log(str,x+dx,y,span*.5,r*.72);
  },
 },{get:(o,k)=>o[k]??(()=>{})});
 const d=pen({getContext:()=>c,getBoundingClientRect:()=>({width,height})});
 d.resize();const L=d.begin();
 function log(label,x,y,a,b){
  const [k,u,v]=transform;
  const box={label,x:L.u*(u+k*x),y:L.u*(v+k*y),a:a*k*L.u,b:b*k*L.u};
  assert.ok(Number.isFinite(box.x+box.y+box.a+box.b));
  boxes.push(box);
 }
 for(const key of ['shape','shade','glow']){
  const base=d[key]; d[key]=(...args)=>{
   if(key==='shape'){
    for(const [x,y] of args[0])assert.ok(Number.isFinite(x+y));
    if(args[1]===shelterInk.inside||args[1]===shelterInk.empty)lines.push(args[0]);
   }else if(key==='shade'){
    const [x,y,w,h]=args;log('shade',x,y,w/2,h/2);
   }else if(args[3]==='#ed3625a9'||args[3]==='#58e7df63'){
    const [x,y,r,col]=args;log(col==='#ed3625a9'?'blood':'lock',x,y,r,r);
   }
   return base(...args);
  };
 }
 const opts={touch,reduced:touch,muted:true,held:new Set()};
 combatArt(d,s,view,L,opts);
 hud(d,s,view,L,opts);
 assert.equal(stack.length,0);
 return {boxes,view,clips,lines,hot:d.hot};
}
const miss=(q,p,gap)=>Math.abs(q.x-p.x)>q.a+gap||Math.abs(q.y-p.y)>q.b+gap;
function checkProjection({j,z}){
 const s=j.s,expected=z?(z.shape==='lane'?1:2):0;
 for(const touch of [false,true])for(const portrait of [false,true]){
  const {view,clips,lines}=render(s,touch,portrait);
  assert.ok(view.points>areas.Judges.edge.length);
  assert.ok(clips>0);
  assert.equal(lines.length,expected);
  if(portrait){
   const light=jurySource(z||s.fight.strokes.find(litCast));
   for(const q of [s.p,s.enemies[0],light]){
    const screen=view.project(q.x,q.y,1.47);
    assert.ok(screen.x>30&&screen.x<360&&screen.y>195&&screen.y<560);
   }
  }
 }
}
for(const [phase,trip] of [['mask',maskTrip],['hood',hoodTrip]])for(const side of [0,1]){
 test(`real combat projection accepts both surveyed object vertices and active holes, with or without reduced motion (${phase}, side ${side})`,()=>{
  checkProjection(trip(side));
 });
}
const oldLamp='225-judge-lamp-1';
test('225 lamp projection keeps the original light in view without active holes',juryArchiveOptions(oldLamp),()=>{
 checkProjection({j:juryArchive(oldLamp)});
});
test('390×844 at 10/110 HP, attack caption, lock, low-health flare and touch areas clear both live emitters',()=>{
 for(const side of [0,1]){
  const {j,z}=lowLamp(side),s=j.s;
  assert.equal(s.p.hp,10);
  assert.equal(z.juryLamp,1-side);
  if(!side){
   assert.equal(s.locked,0);
   assert.equal(displayedNotice(s)?.msg,'靠近敌人再锁定');
   assert.ok(render(s,true).boxes.some(q=>q.label==='靠近敌人再锁定'));
   for(let i=0;i<23;i++)j.step({});
   j.press('lock');
   assert.ok(s.toast.left>.94);
   assert.equal(displayedNotice(s),null);
  }
  assert.equal(s.locked,s.enemies[0].id);
  assert.ok(litCast(z));
  const restored=replayTheater(checkpoint(s));
  assert.equal(restored.s.locked,0);
  restored.press('lock');
  assert.equal(restored.s.locked,s.enemies[0].id);
  assert.ok(render(restored.s,true).boxes.some(q=>q.label==='lock'));
  for(const touch of [true,false]){
   const {view,boxes,hot}=render(s,touch);
   const light=jurySource(z),p=view.project(light.x,light.y,1.47);
   assert.ok(p.x>50&&p.x<340&&p.y>280&&p.y<365);
   for(const key of ['blood','lock',juryHint(s)])assert.ok(boxes.some(q=>q.label===key));
   assert.ok(!boxes.some(q=>q.label==='靠近敌人再锁定'));
   for(const q of boxes)assert.ok(miss(q,p,24),q.label);
   for(const q of hot)assert.ok(miss({x:q.x+q.w/2,y:q.y+q.h/2,a:q.w/2,b:q.h/2},p,24),q.key);
   assert.ok(hot.length>=4);
   if(touch)assert.ok(hot.some(q=>q.key==='lock'));
  }
 }
});
