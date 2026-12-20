import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {dist,tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {islands,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {bankLine,bankPreview,bankReceiver,sightOfBank} from '../src/game/ebb/bank-cues.js';
import {bankSights} from '../src/game/ebb/bank-sight.js';
import {inkResidue} from '../src/game/ebb/ink-borrow.js';
import {dewAim,dewFlowerSight,dewTransfer,acceptsDew} from '../src/game/ebb/dew-bloom.js';
import {mountDewPavilion,dewShutter} from '../src/game/ebb/dew-pavilion.js';
import {dewWays} from '../src/game/ebb/dew-walkways.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {dewWalk} from './ebb-dew-walk.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const file=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const gl=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
const parts=Object.fromEntries(gl.scene.children.map(q=>[q.name,q]));
const room=islands.Dewfall,home=crossings.PaperGoesHome;
const light=lighting({info:{}});
function batch(){
 const p=[];
 return {
  facet(v){for(let i=2;i<v.length;i++)p.push(...v[0],...v[i-1],...v[i]);},
  cap(v,h){this.facet(v.map(([x,z])=>[x,h,z]));},
  side([x,y],[u,v],l,h){this.facet([[x,h,y],[x,l,y],[u,l,v],[u,h,v]]);},
  bake(m){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
   return new T.Mesh(g,m);
  }
 };
}
function pavilion(){
 const q=mountDewPavilion(room,batch,light,parts,letter(room.id));
 return {get:n=>q.group.getObjectByName(n),draw:(s,reduced=false)=>q.draw(s,s.now,{reduced}),lamps:q.lamps};
}
const fixture=name=>({skip:!existsSync(process.env.EAVES_FIXTURE+'/'+name+'.json')});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,[a,b].join('/'));
const positions=s=>(s.fight.strokes||[]).filter(q=>q.bankPetal);
const point=p=>[p.x,p.y];
function ink(){
 const marks={lines:[],gems:[],shapes:[]};
 return {...marks,shape(p){marks.shapes.push(p);},diamond(x,y){marks.gems.push([x,y]);},segment(...v){marks.lines.push(v);}};
}

test('the two drawn blooms commit at the same places and a spent flower leaves only its live partner',()=>{
 let initial,hp;
 const found=[];
 dewWalk('duet',(s,k)=>{
  const q=ink(),pad=s.p.r*.226;
  if(k==='stem'){
   hp=s.p.hp;
   const cue=bankPreview(s);initial=cue.petals;
   assert.deepEqual(initial.map(v=>v.step),[1,2]);assert.equal(cue.trace.length,2);
   bankSights(q,s,point,44);
   assert.equal(q.gems.length,3);
   const rims=q.shapes.filter(v=>v.length===40);
   assert.equal(rims.length,3);
   for(const [i,rim] of [rims[0],rims.at(-1)].entries())
    for(const [x,y] of rim)near(dist({x,y},initial[i]),initial[i].r+pad);
   found.push(k);
  }
  if(k==='budsUp'){
   assert.equal(bankPreview(s),null);
   assert.deepEqual(positions(s).map(point),initial.map(point));
   assert.deepEqual(positions(s).map(p=>p.wind),initial.map(p=>p.wind));
   assert.match(bankLine(s),/实圈.*虚圈/);found.push(k);
  }
  if(k==='early'||k==='late'){
   const [spent,other]=positions(s);
   assert.equal(s.p.hp,hp-spent.power);assert.equal(spent.hit,true);assert.equal(other.hit,false);
   assert.equal(other.t>=other.wind,k==='late');
   dewFlowerSight(q,spent,point,1,'open',pad);
   assert.equal(q.shapes.length,0);
   dewFlowerSight(q,other,point,Math.min(1,other.t/other.wind),k==='early'?'bud':'open',pad);
   assert.equal(q.gems.length,2);assert.equal(q.shapes[0].length,40);
   assert.doesNotMatch(bankLine(s),/断花茎|双芽/);
   found.push(k);
  }
 });
 assert.deepEqual(found,['stem','budsUp','early','late']);
 const {j}=dewWalk('break');
 assert.equal(bankPreview(j.s),null);assert.equal(positions(j.s).length,0);
 assert.equal(inkResidue(j.s).kind,'petal');assert.match(bankLine(j.s),/蓄重击/);
});

test('the receiver uses the first bud, shows a miss, slides open once and cannot pay twice after load',()=>{
 const {draw,get,lamps}=pavilion(),lid=get('WovenShutter1'),coin=get('PetalReturn');
 let saved,paid,price;
 assert.ok(acceptsDew({x:0,y:0},{x:2.179999,y:0}));
 assert.ok(!acceptsDew({x:0,y:0},{x:2.18,y:0}));
 for(const how of ['borrow','miss']){
  const hit=how==='borrow';
  let start;
  dewWalk(how,(s,k)=>{
   draw(s);
   if(k==='arena'){
    assert.equal(coin.visible,false);start=lid.position.clone();near(start.x,-5.75);
   }
   if(k==='cast'||k==='aimed'){
    const target=dewTransfer(s,sightOfBank(s),bankReceiver(s)),marks=ink();
    assert.equal(target.inside,hit);assert.equal(target.queued,false);
    if(k==='aimed')assert.deepEqual(point(target.first),point(bankPreview(s).petals[0]));
    dewAim(marks,point,target);
    assert.equal(marks.gems.length,hit?1:0);assert.equal(marks.lines.length,hit?0:4);
    for(const arc of marks.shapes)for(const [x,y]of arc)near(dist({x,y},target.goal),2.18);
    assert.match(bankLine(s),hit?/开匣|对准/:/落偏|匣外/);
   }
   if(k==='open'||k==='shut'){
    near(lid.position.distanceTo(start),0);
    assert.equal(dewShutter(s).lift,Number(hit));
   }
   if(k==='pour'){
    near(lid.position.distanceTo(start),hit?.642:0);
    assert.equal(coin.visible,hit);assert.equal(lamps.length,1);
   }
   if(k==='claim'){
    saved=checkpoint(s);price=s.cash;assert.equal(lamps.length,2);
    assert.equal(deepSignal(s).action,'收取碎金');
   }
   if(k==='paid'){
    paid=checkpoint(s);assert.equal(s.cash-price,17);assert.equal(coin.visible,false);
    assert.equal(lamps.length,1);assert.ok(!deepSignal(s));
   }
  });
 }
 for(const c of [saved,paid]){
  assert.ok(validCheckpoint(c));
  const {s}=replayTheater(c);draw(s);
  assert.equal(coin.visible,c===saved);
  assert.equal(deepSignal(s)?.id,c===saved?'bankCache':undefined);
  assert.equal(s.cash,c===saved?price:price+17);
  near(Math.hypot(lid.position.x+5.75,lid.position.z-2.63),.642);
 }
});

test('the straightedge moves first, the exercise opens and a mid-reading save restores the settled leaf',()=>{
 const {get,draw}=pavilion();
 const leaf=get('DewReturningLeaf89'),word=get('DewReturnInk89'),guide=get('DewCopyGuide89');
 const wind=get('DewRail').material.uniforms.pageWind,ink=get('WritingSlate').material.uniforms.dewLesson.value;
 let saved,first,gloss;
 dewWalk('ink',(s,k)=>{
  draw(s);
  if(k==='page'){
   assert.equal(deepSignal(s).id,'letter');assert.equal(ink.w,1);
   assert.equal(ink.y,0);assert.equal(word.visible,false);first=guide.position.clone();
  }
  if(k==='align'){assert.ok(guide.position.distanceTo(first)>.14);near(leaf.rotation.x,1.196);}
  if(k==='unfold'){
   assert.ok(ink.y>0&&ink.y<1);assert.ok(leaf.rotation.x>0&&leaf.rotation.x<1.196);
   assert.ok(Math.abs(wind.value)>.09);
   gloss=wind.value;draw(s);near(wind.value,gloss);
   saved=checkpoint(s);
  }
  if(k==='read'){
   assert.equal(word.visible,true);assert.equal(ink.y,1);near(leaf.rotation.x,0);
  }
 });
 assert.ok(validCheckpoint(saved));
 const {s}=replayTheater(saved);draw(s,true);
 assert.equal(wind.value,0);assert.equal(ink.x,0);near(leaf.rotation.x,0);
 assert.equal(word.visible,true);assert.notEqual(deepSignal(s)?.id,'letter');
 s.now=0;draw(s);near(leaf.rotation.x,0);assert.equal(ink.y,1);
});

test('a real defeat clears the warning, the shutter and the ink transfer on retry and retreat',()=>{
 const {draw,get}=pavilion();
 for(const choice of ['again','settle']){
  const {j}=dewWalk('miss');draw(j.s);
  for(let i=0;i<3000&&!j.s.panel;i++)j.step({});
  assert.equal(j.s.panel?.type,'retry');
  const which=j.s.panel.items.findIndex(q=>q.key===choice);assert.ok(which>=0);
  j.press('#'+which);for(let i=0;i<20;i++)j.step({});
  const s=j.s;draw(s);
  assert.equal(s.id,'Dewfall');assert.equal(!!s.fight,choice==='again');
  assert.ok(!sightOfBank(s)?.pending&&!bankPreview(s));assert.ok(!inkResidue(s));
  assert.equal(get('DewCopyDesk89').visible,false);assert.equal(get('PetalReturn').visible,false);
  assert.equal(get('WritingSlate').material.uniforms.dewLesson.value.w,0);
  assert.equal(dewShutter(s).lift,0);
  if(choice==='again'){
   for(let i=0;i<104;i++)j.step({});
   assert.equal(sightOfBank(s).calls,1);assert.equal(sightOfBank(s).pending,null);
   assert.equal(bankPreview(s)?.petals.length,2);
  }
 }
});

test('all three path mouths and the hanging rail leave headroom; only the folded awning clears the return',()=>{
 const {get}=pavilion();
 const apron=['WashedCrib','LivingFeet','DewAwning','DewRail','TiedPaper','PaperRoof'].map(get);
 for(const name of ['DewfallToRegistry','MayflyToDewfall','DewfallToPetals']){
  const beach=name==='MayflyToDewfall'?{mesh:new T.Group(),leg:1}:null;
  const mouth=dewWays(crossings[name],batch,light,beach);
  assert.ok(mouth.material.fragmentShader.includes('float wetTime=dewLesson.x'));
  apron.push(mouth);
 }
 assert.equal(dewWays(home,batch,light,null),null);
 for(const m of apron){
  const a=m.geometry.attributes.position,street=m.name.startsWith('InkLanding'),full=m.name==='PaperRoof';
  let overhang=false;
  const sample=({x:ax,y:h,z:az})=>{
   assert.ok(Number.isFinite(ax+h+az));if(h<.082||h>5.94)return;
   const p={x:ax+(street?0:room.x),y:az+(street?0:room.y),floor:null,openRoutes:full?0:0x7fffffff};
   if(tideLand.support(p,.218,p))
    assert.ok(h<p.floor+.046||h>=p.floor+2.14,[m.name,p.x,h,p.y].join('/'));
   if(h>1.9&&gradeProfile(home.nursery,p.x,p.y).edge>0)overhang=true;
  };
  for(let i=0;i<a.count;i+=3){
   const center=new T.Vector3();
   for(let j=i;j<i+3;j++){
    const v=new T.Vector3().fromBufferAttribute(a,j);center.add(v);sample(v);
   }
   sample(center.multiplyScalar(1/3));
  }
  assert.equal(overhang,full,m.name);
 }
});

test('the old rain descent reaches all four banks and clears the reading desk for an encore',
 fixture('145-DewfallToAurora--1-mid'),()=>{
 const {get,draw}=pavilion(),marks=[];
 const {j}=dewWalk('inlet',(s,k)=>{
  draw(s);
  if(k==='trench')assert.ok(s.p.floor<-.68);
  if(k==='ditch')assert.ok(s.p.floor<-.41&&s.p.floor>-.62);
  if(k==='arrival')assert.equal(s.id,'Dewfall');
  if(k==='desk')assert.equal(deepSignal(s).id,'letter');
  if(k==='center'||k==='start'){
   assert.equal(roadAllowed(s,home),false);assert.equal(get('PaperRoof').visible,true);
   assert.equal(get('TiedPaper').visible,false);assert.ok(get('DewCopyDesk89').visible);
   assert.equal(deepSignal(s).id,'recall');
  }
  if(['south','ferry','seed','press'].includes(k))marks.push(k);
 });
 assert.deepEqual(marks,['south','ferry','seed','press']);
 assert.equal(j.s.fight?.key,'encoreDewfall');assert.ok(!get('DewCopyDesk89').visible);
 assert.equal(get('DewRail').material.uniforms.pageWind.value,0);
});

test('the lowered homeward branch stays open after saving mid-sill and on the walk back',
 fixture('46-read-return'),()=>{
 const {get,draw}=pavilion();
 let stored;
 const {j}=dewWalk('home',(s,k)=>{
  draw(s);
  assert.equal(roadAllowed(s,home),true);assert.equal(get('PaperRoof').visible,false);
  assert.equal(get('TiedPaper').visible,true);assert.equal(get('EavesLowCradle').visible,true);
  if(k==='return')assert.equal(deepSignal(s).id,'paperReceiver');
  if(k==='sill'){assert.ok(s.p.floor<-.69);stored=checkpoint(s);}
 });
 assert.ok(validCheckpoint(stored));near(j.s.p.floor,0);
 const {s}=replayTheater(stored);draw(s,true);
 assert.ok(s.p.floor<-.69&&get('TiedPaper').visible);
 assert.equal(get('PaperRoof').visible,false);assert.equal(roadAllowed(s,home),true);
});
