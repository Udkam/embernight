import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import * as T from '../src/vendor/three.min.js';
import {areas,direction} from '../src/game/land.js';
import {moves} from '../src/game/catalog.js';
import {deflect,effect,fieldsTick,guardWindow,hazard} from '../src/game/contact.js';
import {telegraph,warningStep} from '../src/game/opposition.js';
import {reactionLook} from '../src/game/strike-read.js';
import {vapor} from '../src/game/vapor.js';
import {replayTheater} from './ebb-theater-replay.mjs';

const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const same=(a,b,msg)=>assert.ok(isDeepStrictEqual(a,b),msg);
const near=(a,b)=>Math.abs(a-b)<.00005;
const legacy=s=>({...s,spring:false});
const find=(s,kind)=>s.fx.find(f=>f.kind===kind);

// Keep the old checkpoint intact and resolve the actual boss attack on
// the next simulation step.
function ready(response,charged,rim){
 const s=replayTheater(old['2-plant']).s;
 Object.assign(s,{spring:true,fx:[],shots:[],fields:[]});
 s.fight.strokes=[];
 s.tide.arc.ring=charged?1:0;
 if(rim)s.bag.push('rim');
 Object.assign(s.p,{parryGlow:0,guard:guardWindow(s)-(response==='perfect'?.02:.11),
  blink:0,shield:0,dodge:null,swing:null});
 return s;
}
function release(s,key){
 const e=s.enemies[0];
 e.a=direction(e,s.p);
 telegraph(s,e,key);
 e.attack.left=1/240;
 warningStep(s,e,1/120);
}
function clash(response='guard',rim=false){
 const s=ready(response,true,rim),p=s.p,e=s.enemies[0],wheel=moves.wheel;
 effect(s,'cut',p,.214,{key:'wheel',tone:'mint',a:direction(p,e),t:13/120,height:.926,
  index:1,side:wheel.side,heavy:wheel.heavy,r:wheel.reach,spread:wheel.spread,hit:true});
 release(s,'bough');
 const mark=find(s,'parry'),wave=find(s,'wave');
 assert.deepEqual([mark.response,mark.target,p.who],[response,0,e.id]);
 assert.ok(wave.serial<mark.serial && wave.t===mark.t);
 return s;
}

// Copy only the emitted vertices. Reusing the renderer across captures
// exposes stale frame state and accidental replacement of pooled resources.
function renderer(t){
 const scene=new T.Scene(),renderer=vapor(scene),meshes=scene.children.slice();
 const camera=new T.OrthographicCamera(-16,16,9,-9,.1,72);
 const resources=meshes.map(m=>[m.geometry,m.material]);
 t.after(()=>renderer.dispose());
 assert.equal(meshes.length,6);
 return (s,reduced=false,lamps=[])=>{
  const p=s.p,center={x:p.x,z:p.y,w:32,depth:18};
  camera.position.set(p.x,20,p.y+20);
  camera.lookAt(p.x,0,p.y);
  camera.updateMatrixWorld();
  const env={p,room:areas[s.id],lamps,windups:[],falls:[],loads:[],blade:null};
  renderer.draw(s,reduced?0:s.now,{room:s.id,mode:'play',center,reduced},env,camera);
  assert.equal(scene.children.length,6);
  return meshes.map((m,i)=>{
   const g=m.geometry,n=g.drawRange.count;
   assert.ok(scene.children[i]===m && g===resources[i][0] && m.material===resources[i][1]);
   assert.ok(m.material.forceSinglePass && m.material.depthTest && !m.material.depthWrite);
   assert.equal(m.visible,n>0);
   const take=name=>g.attributes[name].array.slice(0,n*g.attributes[name].itemSize);
   return {position:take('position'),pigment:take('pigment'),uv:take('uv')};
  });
 };
}

// Read a billboard by its actual world-space centre and half-width. The
// camera's right axis is +X. Opposite corners are vertices 0 and 5.
function light(layers,p,height,radius,layer=3){
 const {position:v,pigment:c}=layers[layer];
 for(let i=0;i<v.length;i+=18){
  if(near((v[i]+v[i+15])/2,p.x) && near((v[i+1]+v[i+16])/2,height) &&
    near((v[i+2]+v[i+17])/2,p.y) && (radius==null||near((v[i+3]-v[i])/2,radius)))
   return [...c.slice(i/18*24,i/18*24+4)];
 }
}

// Isolate an appended ribbon from the ambient trace and the parry shards.
// Shards are emitted before the effect loop even when the answer comes first.
function ribbon(draw,s,mark,f,reduced=false){
 const trace=fx=>draw({...s,fx,fields:[]},reduced)[2];
 const start=trace([mark]).pigment.length;
 const {position,pigment}=trace([f,mark]);
 assert.ok(pigment.length>start && position.every(Number.isFinite),f.kind);
 return {position:position.slice(start/4*3),pigment:pigment.slice(start)};
}
function peak({pigment:c}){
 let j=0;
 for(let i=4;i<c.length;i+=4)if(c[i+3]>c[j+3])j=i;
 return [...c.slice(j,j+4)];
}
function rimColor(rgba,response){
 const [r,g,b,a]=rgba;
 assert.ok(a>0 && (response==='guard'?b>g && g>r:r>g && g>b),response+' '+rgba);
}

for(const response of ['guard','perfect']){
 test('Spring '+response+' pairs the earlier wave and sweep with the actual impact in the same frame',t=>{
  const draw=renderer(t),s=clash(response,response==='perfect'),mark=find(s,'parry');
  const before=structuredClone(s.fx);
  const base=draw(legacy(s)),live=draw(s),quiet=draw(s,true);
  for(let i=0;i<6;i++){
   same(live[i].position,base[i].position,'batch '+i+' moved');
   same(live[i].uv,base[i].uv,'batch '+i+' changed UVs');
   if(i!==2 && i!==3)same(live[i].pigment,base[i].pigment,'unrelated batch '+i);
  }
  const point=v=>light(v,mark,mark.height+mark.floor,reactionLook(mark).blur);
  rimColor(point(live),response);
  rimColor(point(quiet),response);
  assert.ok(point(quiet)[3]<point(live)[3] && point(live)[3]<point(base)[3]);
  const core=v=>light(v,mark,mark.height+mark.floor,.216);
  if(response==='perfect')rimColor(core(live),response);
  else assert.equal(core(live),undefined);
  assert.equal(core(quiet),undefined);
  // Both kinds of fragment can occupy the same pixel on the first tick.
  const contact={...find(s,'contact'),x:mark.x,y:mark.y};
  const overlap={...s,fx:[mark,contact]};
  const tip=v=>light(v,mark,mark.height,.024*1.22*3.81);
  const other=v=>light(v,contact,contact.height,.045*1.22*3.81);
  const hit=draw(overlap),plain=draw(legacy(overlap));
  rimColor(tip(hit),response);
  assert.ok(tip(hit)[3]<tip(plain)[3] && other(hit));
  same(other(hit),other(plain),'coincident contact sparks');
  const effects=s.fx.filter(f=>['wave','ring','cut'].includes(f.kind));
  assert.deepEqual(effects.map(f=>f.key||f.kind),['wheel','cut','wave','ring']);
  for(const f of effects){
   const a=ribbon(draw,legacy(s),mark,f),b=ribbon(draw,s,mark,f),c=ribbon(draw,s,mark,f,true);
   same(a.position,b.position,f.kind+' radius, sweep angle or height changed');
   same(b.position,c.position,f.kind+' moved in reduced motion');
   assert.ok(peak(c)[3]>0 && peak(c)[3]<peak(b)[3] && peak(b)[3]<peak(a)[3]*.65,f.key||f.kind);
   if(f.kind!=='cut')rimColor(peak(b),response);
  }
  assert.deepEqual(s.fx,before);
 });
}

test('An old perfect response works without a wave, leaving the later return and unrelated rings alone',t=>{
 const s=replayTheater(old['2-plant']).s,draw=renderer(t);
 const mark=find(s,'parry'),cut=s.fx.find(f=>f.key==='return');
 assert.ok(mark.response==='perfect' && cut.t<mark.t && !find(s,'wave'));
 const view={...s,spring:true};
 const original=draw(s);
 same(draw(legacy(s)),original,'legacy fixture changed');
 rimColor(light(draw(view),mark,mark.height+mark.floor,reactionLook(mark).blur),'perfect');
 for(const f of [cut,...s.fx.filter(f=>f.kind==='ring' && f.tone!=='gold')]){
  same(ribbon(draw,view,mark,f),ribbon(draw,s,mark,f),f.key||f.tone);
 }
 same(draw(s),original,'spring tint persisted into the checkpoint');
});

test('Only the same guard owns its ring and wave, never a reflected shot, a new cut or a nearby cast',t=>{
 const draw=renderer(t),s=clash(),mark=find(s,'parry'),wave=find(s,'wave'),ring=find(s,'ring');
 const far=ready('perfect',true);
 far.enemies[0].x=far.p.x+7;
 deflect(far,far.enemies[0],{a:0});
 const shot=far.fx.find(f=>f.kind==='wave' && f.spread<Math.PI);
 assert.equal(shot.r,2.9);
 same(ribbon(draw,far,find(far,'parry'),shot),ribbon(draw,legacy(far),find(far,'parry'),shot),'reflection');
 const wheel=find(s,'cut'),enemy=s.fx.find(f=>f.enemy);
 for(const f of [{...wave,t:.01},{...ring,t:.01},{...ring,tone:'fire'},{...wave,x:wave.x+4},
   {...enemy,t:.01},{...enemy,x:enemy.x+10},{...wheel,x:wheel.x+10},
   {...ring,r:2.162,time:.311},{...wave,r:2.724,time:.426},{...ring,x:ring.x-.3}]){
  same(ribbon(draw,s,mark,f),ribbon(draw,legacy(s),mark,f),JSON.stringify(f));
 }
 const later={...mark,t:.09},newCut={...wheel,t:.01};
 same(ribbon(draw,s,later,newCut),ribbon(draw,legacy(s),later,newCut),'a new wheel');
});

test('The shoulder flash dims independently of the co-located ember, its lamp and its ground ring',t=>{
 const s=clash(),p=s.p,draw=renderer(t);
 const ember=hazard(s,p,'ember',3.62,2.677,{t:112/120});
 const lamp={...ember,z:1.04,w:1.631},shoulder={x:p.x,y:p.y,z:1.084,w:2.161};
 const base=draw(legacy(s),false,[shoulder,lamp]),live=draw(s,false,[shoulder,lamp]);
 const beam=v=>light(v,p,shoulder.z);
 assert.ok(beam(live)[3]>0 && beam(live)[3]<beam(base)[3]);
 rimColor(beam(live),'guard');
 const fire=v=>light(v,p,lamp.z);
 assert.ok(fire(live));
 same(fire(live),fire(base),'ember lamp');
 const other=[{...shoulder,w:1.631}];
 same(beam(draw(s,false,other)),beam(draw(legacy(s),false,other)),'unrelated lamp at the same height');
 const n=draw({...s,fields:[]})[2].pigment.length;
 assert.ok(live[2].pigment.length>n);
 same(live[2].pigment.slice(n),base[2].pigment.slice(n),'ember perimeter');
});

test('Four reflected sow seeds keep their flight vertices and lose only the overlapping mist',t=>{
 const s=ready('perfect',false),draw=renderer(t);
 release(s,'sow');
 // Keep the half-fan up to its centre. The first three pass the player,
 // then the centre seed triggers strikePlayer, deflect and scrape.
 s.shots=s.shots.slice(0,4);
 for(let i=0;i<24 && !find(s,'parry');i++)fieldsTick(s,1/120,1/120);
 const mark=find(s,'parry');
 assert.equal(mark.response,'perfect');
 assert.equal(s.shots.length,4);
 assert.ok(s.shots.every(q=>q.ally && q.owner===s.p.who && q.t===mark.t));
 const before=structuredClone(s.shots);
 for(const reduced of [false,true]){
  const base=draw(legacy(s),reduced),live=draw(s,reduced);
  assert.ok(live[4].position.length>0);
  same(live[4],base[4],'solid flights changed');
  same(live[5].position,base[5].position,'mist moved');
  for(const q of s.shots)for(const [z,width] of [[.891,3.147],[.893,1.488]]){
   const mist=v=>light(v,q,z,q.r*width,5);
   const a=mist(base),b=mist(live);
   same(a.slice(0,3),b.slice(0,3),'reflected colour changed');
   assert.ok(b[3]>0 && b[3]<a[3],'mist should dim while leaving the seed visible');
  }
 }
 const q=s.shots[0];
 function mistAt(distance,age){
  const shot={...q,x:mark.x+distance,y:mark.y,t:age};
  const state={...s,fx:[{...mark,t:age}],shots:[shot]};
  const alpha=v=>light(draw(v),shot,.891,shot.r*3.147,5)[3];
  return alpha(state)/alpha(legacy(state));
 }
 const close=mistAt(1.64,0),fade=mistAt(1.92,0),later=mistAt(1.64,.06);
 assert.ok(close>0 && close<fade && fade<1 && close<later && later<1);
 assert.equal(mistAt(2.2,0),1);
 assert.equal(mistAt(1.64,.12),1);
 for(const state of [
  {...s,fx:[]},{...s,id:'Sight'},
  {...s,shots:[{...q,ally:false,cue:true},{...q,owner:0},{...q,t:.04}]}
 ]){
  draw(s);
  const live=draw(state),base=draw(legacy(state));
  same(live.slice(4),base.slice(4),'stale or unrelated seed mist');
 }
 assert.deepEqual(s.shots,before);
});

test('Spring tint clears on the next draw when the response, chapter, actor or fight ceases to qualify',t=>{
 const s=clash(),draw=renderer(t),mark=find(s,'parry');
 const replace=patch=>s.fx.map(f=>f===mark?{...f,...patch}:f);
 const active=draw(s);
 assert.ok(!isDeepStrictEqual(active,draw(legacy(s))));
 for(const patch of [
  {spring:1},{id:'Sight'},{fight:null},{fight:{...s.fight,waiting:true}},
  {run:false},{death:true},{cut:true},{ending:true},{p:{...s.p,who:0}},
  {enemies:[{...s.enemies[0],hp:0}]},{enemies:[{...s.enemies[0],model:'Lens'}]},
  {fx:replace({t:mark.time})},{fx:replace({response:'weight'})},{fx:replace({kind:'contact'})},
  {fx:s.fx.filter(f=>f!==mark),p:{...s.p,guard:guardWindow(s)}}
 ]){
  const state={...s,...patch},base=draw(legacy(state));
  draw(s);
  same(draw(state),base,'stale frame after '+Object.keys(patch));
 }
 same(draw(s),active,'return to the same simulation frame');
});
