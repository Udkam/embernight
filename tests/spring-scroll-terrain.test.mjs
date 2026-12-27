import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {areas,move,tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {scrollFoot,useScrollFoot} from '../src/game/ebb/spring-scroll-foot.js';
import {doorway,scrollState,unfolded,walkScroll} from '../src/game/ebb/spring-scroll-space.js';
import {scrollSignal} from '../src/game/ebb/spring-scroll-path.js';
import {scrollAt,scrollBed,scrollChannel,scrollPage,scrollSample,scrollSize,scrollSupport} from '../src/game/ebb/spring-scroll-terrain.js';

const {abs,hypot,min,max}=Math;
const state=()=>({inside:true,i:0,j:0,seed:214,marks:0,home:'',signed:false,entry:0});
const road=[[0,8],[6.2,-12.7],[17.5,-7.2],[33,-14.2],[19,-27.5],[0,-48]];
const close=(a,b,eps=1e-6)=>assert.ok(abs(a-b)<eps,a+' / '+b);

test('the true arena stays level, reserve the screens in exploration too',()=>{
 const a={...state(),j:-1},old=areas.Landscape;
 assert.deepEqual(scrollPage(a,319+24,-137-24),{i:1,j:-1,dx:-24,dz:-24});
 assert.deepEqual(scrollPage(a,319-24.5,-137-24.5),{i:-1,j:-2,dx:23.5,dz:23.5});
 for(const p of old.edge)assert.equal(scrollSample(a,p.x,p.y).floor,0);
 let solid=0;
 for(let u=-20.5;u<21;u+=.23)for(let v=-16.5;v<14;v+=.23){
  const x=319+u,y=-137+v,q=scrollSample(a,x,y);
  assert.equal(q.floor,0);
  const gap=min(4,...old.walls.map(w=>hypot(x-w.x,y-w.y)-w.r));
  close(q.clearance,gap);
  const to={x,y,floor:99},valid=scrollSupport(to,.377,{floor:0},a);
  assert.equal(valid,gap>=.377-.00005);
  assert.equal(to.floor,valid?0:99);
  solid+=+!valid;
 }
 assert.ok(solid>460);
 assert.ok(!scrollSupport({x:319,y:-137},.377,{floor:0},{...a,inside:false}));
});

test('real support runs forty pages out and back along all four compass axes',t=>{
 const a=state(),p={x:319,y:-137,floor:0,bridge:'ew',r:.377};
 const s={p,id:'Landscape',spring:true,now:0,done:{},shots:[],fx:[],fields:[],tide:{arc:{scroll:a},trail:[]}};
 useScrollFoot(p,a);
 let longest=0,steps=0;
 for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
  for(const sign of [1,-1])for(let n=0;n<40*scrollSize;n++){
   const before=unfolded(a,p),x=before.x+dx*sign,z=before.z+dz*sign;
   // move() still sweeps at <= .172 m. Only an accepted move may rebase.
   close(move(p,dx*sign,dz*sign),1);
   s.now+=.11;walkScroll(s);
   const after=unfolded(a,p);
   close(after.x,x);close(after.z,z);
   assert.ok(p.x>=295&&p.x<343&&p.y>=-161&&p.y< -113);
   assert.equal(tideLand.site(p),'Landscape');
   close(scrollAt(a,x,z).floor,p.floor);
   longest=max(longest,abs(a.i),abs(a.j));steps++;
  }
  assert.deepEqual([a.i,a.j],[0,0]);
  close(p.x,319,1e-9);close(p.y,-137,1e-9);
 }
 assert.equal(longest,40);
 assert.equal(scrollFoot(JSON.parse(JSON.stringify(p))),undefined);
 t.diagnostic(steps+' metres through move(), support(), site() and walkScroll()');
});

test('the ford, a continuous dry landing and both sides of the handprint detour support a full body',t=>{
 const a=state();
 let nearest=4,wet=0,dry=0,count=0;
 for(let j=1;j<road.length;j++){
  const [x,z]=road[j-1],[u,v]=road[j],length=hypot(u-x,v-z);
  const dx=(u-x)/length,dz=(v-z)/length;
  for(let d=0;d<=length;d+=.05){
   const b=scrollAt(a,x+dx*d,z+dz*d);
   nearest=min(nearest,b.clearance);
   if(j===3){
    if(b.water>=.47){wet+=.05;dry=0;}
    else if(wet&&b.water<.22)dry+=.05;
   }
   for(const r of [-1.15,0,1.15]){
    const q=scrollAt(a,x+dx*d-r*dz,z+dz*d+r*dx);
    assert.ok(q.clearance>.377);
    close(hypot(q.flow.x,q.flow.z),1);
    count++;
   }
  }
 }
 assert.ok(wet>=1.6&&wet<2.6&&dry>3.65);
 for(const [x,z] of road)for(let k=0;k<36;k++){
  const q=scrollAt(a,x+1.7*Math.cos(k),z+1.7*Math.sin(k));
  assert.equal(q.water,0);
  assert.ok(q.clearance>.377);
 }
 t.diagnostic(count+' probes, centre clearance '+nearest.toFixed(3)+' m, wet '+wet.toFixed(2)+' m, dry '+dry.toFixed(2)+' m');
});

test('the leading boat follows one wet channel, then the old beds vary between revisitable leaves',t=>{
 let knots=0;
 for(const seed of [0,1,70,214,407,1023,392199]){
  for(let k=0;k<=230;k++){
   const z=2-.1*k,x=scrollChannel(seed,z),sample=scrollBed(seed,x,z);
   assert.ok(Number.isFinite(x)&&sample.water>=.47&&sample.clearance>1.3);
   assert.ok(abs(scrollChannel(seed,z-.1)-x)<.1);
   knots++;
  }
  for(const z of [-3950,-31,15,2893])assert.ok(Number.isFinite(scrollChannel(seed,z)));
 }
 const a=state(),wet=(x,z)=>scrollBed(a.seed,x,z).water>=.47;
 let river=0,copy=0;
 for(let x=-100;x<=100;x+=2)for(let z=-100;z<=100;z+=2)if(wet(x,z)){
  river++;copy+=wet(x+26,z);
 }
 assert.ok(river>1000&&copy<river*.53);
 let driest=1,fullest=0;
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  let total=0;
  for(let dx=-24;dx<24;dx+=2)for(let dz=-24;dz<24;dz+=2){
   total+=wet(i*48+dx,j*48+dz);
  }
  const x=i*48,z=j*48;
  const seen=scrollAt(a,x+2.67,z+1.04);
  for(let j=0;j<16;j++){
   const centre=scrollAt(a,x+1.55*Math.cos(j),z+1.55*Math.sin(j));
   assert.equal(centre.water,0);
   assert.ok(centre.clearance>1.55);
  }
  assert.deepEqual(scrollSample({...a,i,j},321.67,-135.96).kind,seen.kind);
  close(scrollSample({...a,i,j},321.67,-135.96).floor,seen.floor);
  driest=min(driest,total/576);fullest=max(fullest,total/576);
 }
 assert.ok(driest<.03&&fullest>.45);
 t.diagnostic(knots+' wet boat samples, '+copy+'/'+river+' wet matches after a 26 m shift, leaf wet coverage '+driest.toFixed(3)+'–'+fullest.toFixed(3));
});

test('an actual visit enters, signs each stop on foot, returns, and can still choose the fight',()=>{
 const initial=JSON.parse(readFileSync(new URL('./fixtures/landscape-61-entry.json',import.meta.url),'utf8')).state;
 const j=visitGarden(initial.seed,{},{spring:true});
 j.data=checkpoint({...initial,spring:true,cut:null,p:{...initial.p,...doorway}});
 assert.ok(validCheckpoint(j.data));
 j.resume();j.step({});
 const {s}=j;
 const meet=id=>{
  assert.equal(scrollSignal(s)?.id,id);
  j.press('interact');
  assert.notEqual(s.panel?.items?.[0]?.key,'retryWrite');
 };
 function walk([x,z]){
  for(let k=0;k<1450;k++){
   const a=scrollState(s),q=unfolded(a,s.p);
   const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz);
   assert.ok(!s.panel&&!s.cut&&!s.fight&&s.id==='Landscape');
   close(s.p.floor,scrollAt(a,q.x,q.z).floor);
   if(d<.09){assert.ok(validCheckpoint(checkpoint(s)));return;}
   j.step({x:dx/d,y:dz/d});s.notes.length=0;
  }
  assert.fail('cannot walk to '+x+','+z);
 }
 meet('unfold');
 for(const [k,mark] of [1,3,23,31].entries()){
  walk(road[k+1]);
  if(k===2)assert.equal(scrollState(s).marks,19);
  meet('leafScroll');
  assert.equal(scrollState(s).marks,mark);
 }
 walk(road.at(-1));
 assert.equal(scrollSignal(s).id,'challenge');
 walk([4.4,-55.6]);
 assert.equal(s.p.floor,0);
 walk(road[0]);meet('leaveScroll');
 assert.equal(scrollState(s),null);
 assert.equal(s.p.x,doorway.x);assert.equal(s.p.y,doorway.y);
 meet('unfold');
 assert.equal(scrollState(s).marks,31);
 walk(road.at(-1));meet('challenge');
 assert.equal(s.panel.items[0].key,'contest');
 j.press('accept');
 if(s.cut)j.press('skip');
 assert.equal(s.fight.key,'undertowLandscape');
 assert.equal(s.p.floor,0);
});
