import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossWays,crossings,creeks,islands,keyhole,roadAllowed} from '../src/game/ebb/delta.js';
import {byway,gradeSupport} from '../src/game/tide/ground.js';
import {bankPreview,bankReceiver} from '../src/game/ebb/bank-cues.js';
import {waterMusic,suites} from '../src/game/ebb/program.js';
import {leaveInk} from '../src/game/ebb/ink-borrow.js';
import {craftThread} from '../src/game/ebb/ally-craft.js';
import {curtainPoint,cinemaLetter} from '../src/game/ebb/cinema.js';
import {filmFrameSize,framePlan} from '../src/game/ebb/film-aperture.js';
import {naturalFilm} from './film-aperture-replay.mjs';
import {replayShowing} from './reel-exit-replay.mjs';
import {reelExitCases} from '../src/game/ebb/reel-exit-layout.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {lockCandidate} from '../src/game/intent.js';
import {local,dist,direction,ahead,clear,lineFree,PI} from '../src/game/land.js';

const itinerary={seed:214,order:[1,2,5],slots:[0,1,2,3,4,5],rim:true,finish:false,collect:false};
const bouts=opts=>passage({...itinerary,...opts});
const zone={Spin:'kiln',Sight:'lens',Frit:'mirror',Dewfall:'bloom'};
const caps={Spin:4,Sight:4,Frit:5,Dewfall:4};
const capture=(s,name)=>{
 if(!process.env.CROSS_PROOF)return;
 const p=checkpoint(s);assert.ok(validCheckpoint(p),name);
 writeFileSync(resolve(process.env.CROSS_PROOF,'19-'+name+'.json'),JSON.stringify(p));
};
const hold=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const until=(j,when,i={},max=793)=>{for(let k=0;k<max;k++){if(when())return;j.step(i);}throw Error('Wait '+j.s.id+': '+JSON.stringify(j.s.fight?.inkSet));};
const setUp=(id)=>{
 const j=bouts({stop:id+'-start',order:id==='Proof'?[0]:itinerary.order}).j,s=j.s;
 s.countdown=0;s.transition=0;s.toast=null;
 Object.assign(s.p,local(id,[0,4.5]),{blink:4,kx:0,ky:0});
 const x=[0,-4.2,4.7,1.6],y=[-3.4,-.1,-.23,1.32];
 for(const e of s.enemies){const k=e.paperRole??0;Object.assign(e,local(id,[x[k],y[k]]),{gather:0,stun:0,windCD:99,kx:0,ky:0});}
 return j;
};

test('the four other banks each reach their full authored cast using ordinary campaign inputs',()=>{
 const stats={};
 const v=bouts({prepareReturn:true,inspect(s){
   if(!zone[s.id])return;
   const b=s.fight,row=stats[s.id]??={ids:new Map(),peak:0};
   if(b.inkSet){
     for(const e of s.enemies)row.ids.set(e.paperRole,e.model);
     row.peak=Math.max(row.peak,s.enemies.filter(e=>e.hp>0).length);
   }
 }});
 assert.equal(v.j.s.id,'Sounding');
 assert.deepEqual(Object.fromEntries(Object.entries(stats).map(([id,q])=>[id,q.ids.size])),{Frit:6,Spin:5,Sight:5,Dewfall:6});
 for(const [id,q] of Object.entries(stats))assert.ok(q.peak<=caps[id]&&q.peak>=3,id);
});

test('each shore retains its theme but leaves a quieter beat for its committed danger cue',()=>{
 const expected={Spin:'clay',Frit:'pane',Sight:'sky',Dewfall:'seed'};
 const stats=new Map();
 bouts({prepareReturn:true,inspect(s){
   if(!expected[s.id]||!s.fight.inkSet)return;
   const name=waterMusic(s);
   const options=stats.get(s.id)||new Set();options.add(name);stats.set(s.id,options);
   assert.ok(name.startsWith(expected[s.id])&&Object.keys(suites[name]).length);
 }});
 for(const id of Object.keys(expected))assert.ok([...stats.get(id)].some(q=>q.endsWith('Run')));
 const j=setUp('Sight');until(j,()=>bankPreview(j.s)?.locked);
 until(j,()=>waterMusic(j.s)==='skyStill');
 const soft=suites.skyStill,full=suites.skyRun;
 assert.ok(soft.skyBank<full.skyBank&&soft.skyOars<full.skyOars);
});

for(const [id,kind] of Object.entries(zone))test(id+' commits its own physical hazard, not a clone of the earlier paper fight',()=>{
 const j=setUp(id),s=j.s,b=s.fight;
 until(j,()=>bankPreview(s)?.kind===kind);
 const preview=bankPreview(s),f=b.inkSet.bank;
 capture(s,id+'-line');
 assert.ok(preview.trace?.length>=2||kind==='kiln');
 if(kind==='mirror'){
   assert.ok(preview.pearl&&!s.enemies.includes(preview.pearl));
   assert.equal(lockCandidate(s,preview.pearl,12),false);
 }
 if(kind==='lens'){
   until(j,()=>bankPreview(s)?.locked);
   capture(s,id+'-locked');
   const frozen=bankPreview(s).target;
   hold(j,10,{x:1});
   assert.deepEqual(bankPreview(s).target,frozen);
 }
 until(j,()=>f.finished>=1);
 capture(s,id+'-commit');
 if(kind==='mirror'){
   until(j,()=>f.turns>=2);
   assert.equal(s.enemies.filter(e=>e.pearlWeight&&e.hp>0).length,1);
 }
 if(kind==='kiln')assert.ok(f.play&&f.play.points.length===3&&dist(f.play.points[0],f.play.points[2])>2);
 if(kind==='lens')assert.equal(b.strokes.filter(z=>z.bankCast&&z.kind==='ray').length,2);
 if(kind==='bloom')assert.ok(b.strokes.some(z=>z.bankPetal)&&b.strokes.filter(z=>z.bankPetal&&!z.cut).length<=2);
 assert.ok(validCheckpoint(checkpoint(s)));
});

test('the new characters are encountered in old streets and can provide a single real assist',()=>{
 const j=setUp('Proof'),s=j.s,k=s.enemies.find(e=>e.model==='Kite'),a=s.enemies.find(e=>e.model==='MountBinder');
 assert.ok(k&&a&&s.fight.craftCast);
 capture(s,'Proof-cast');
 Object.assign(a,local(s.id,[2.4,1.38]),{gather:0,windCD:99});
 Object.assign(k,local(s.id,[-.71,1.65]),{gather:0,stun:3.4,poise:3,windCD:99});
 until(j,()=>craftThread(s)?.peer===k);
 until(j,()=>s.fight.craftRelief);
 assert.ok(k.stun<.1&&k.poise>12);
 assert.ok(validCheckpoint(checkpoint(s)));
 const v=setUp('Wings');assert.ok(v.s.enemies.some(e=>e.model==='ShadeTailor'));
});

test('earned boardwalks remain physically shut on old saves and carry real movement in both directions once open',()=>{
 const roads=[['PaperBackWalk',1],['DrownedReturn',2],['UnlitConstellation',16]];
 const v=bouts({order:[0,5],prepareReturn:true,sideTrip({s,roam,mark}){
 for(const [key,gate] of roads){
  const way=crossings[key],[x,y]=way.points[1],p={x,y,floor:way.observatory?.points.find(v=>v[0]===x&&v[1]===y)?.[2]??0,sluice:true};
  assert.equal(way.gate,gate);assert.equal(roadAllowed(s,way),false);
  const tread=(open)=>(way.ink||way.silk||way.observatory)?gradeSupport({...p,openRoutes:open},.35,null)?.way.slug:byway(p,.35,true,open)?.id;
  assert.notEqual(tread(0),key);
  assert.equal(tread(gate),key);
 }
 // Start at the proven post-battle condition; this trial exercises the
 // geometry and saved gates, not the separately tested charged actions.
 Object.assign(s.tide.arc,{fanImprint:true,inkFerry:true,openedBanks:['Sight']});
 assert.equal(crossWays(s)&19,19);
 s.p.openRoutes=crossWays(s);
 for(const [slug] of roads){
   const {street,end}=crossings[slug];roam(street);
   for(const to of [end,street]){
     const edge=creeks[s.id].find(q=>q.path.slug===slug);
     assert.ok(edge);roam(to,[edge]);assert.equal(s.id,to);
     mark(slug+'-'+to);
   }
 }
 }});
 assert.equal(v.j.s.id,'Sounding');
 assert.ok(v.images.every(([,p])=>validCheckpoint(p)));
});

test('Sight charged redirection only opens the bonus when the locked beam reaches the visible receiver',()=>{
 for(const onTarget of [true,false]){
   const j=setUp('Sight'),s=j.s,b=s.fight,receiver=bankReceiver(s);
   const lens=s.enemies.find(e=>e.model==='Lens'),prism=s.enemies.find(e=>e.model==='Prism');
   const hero=[0,.54,-.54,1.05,-1.05,1.57,-1.57,PI].map(a=>ahead(receiver,a,7.35))
     .find(q=>clear(q,1.26,'Sight')&&lineFree('Sight',q,receiver,.44));
   assert.ok(hero,'receiver must have a clear firing angle');
   const a=direction(hero,receiver)+(onTarget?0:PI/1.5);
   const m=ahead(hero,a,.583);
   assert.ok(clear(m,.34,'Sight'));
   Object.assign(s.p,hero,{a,charge:0,blink:5,focus:32,gather:0});
   const bend=ahead(hero,direction(hero,receiver)+PI*.83,2.6);
   const root=ahead(hero,direction(hero,receiver)-PI*.63,2.8);
   for(const [e,q] of [[lens,root],[prism,bend]])Object.assign(e,q,{gather:0,windCD:80,kx:0,ky:0});
   assert.ok(leaveInk(s,'prism',m,a));
   hold(j,12,{aim:a,intent:'look'});
   j.press('heavy',a,'look');hold(j,74,{heavy:true,aim:a,intent:'look'});hold(j,27,{aim:a,intent:'look'});
   assert.equal(b.inkSet.bank?.borrowed,1,'normal charged input consumes the prism');
   until(j,()=>b.inkSet.bank.finished>0,{},420);
   assert.equal(b.inkSet.bank.opening,onTarget,'no free cache for redirecting away from its receiver');
   assert.ok(validCheckpoint(checkpoint(s)));if(onTarget)capture(s,'Sight-borrow');
 }
});

test('walk to the unrolled cinema, physically cut the second-phase wire, beat the Cutter and restore the way out',()=>{
 const shot=[],mix=new Set();let cutProof,genuine,recoveredLetter;
 const v=bouts({order:[1],snap:['cinema-entrance','cinema-return'],sideTrip({s,j,walk,roam,battle,menu,mark,command,wait}){
   const start=keyhole(s,'LampCinema');
   assert.match(start,/封幕/);
   roam('ReelFoyer');
   const w=curtainPoint(s);walk(w,.523);assert.equal(deepSignal(s)?.id,'reelLatch');capture(s,'Cinema-latch');
   command('interact');wait(24);assert.ok(crossWays(s)&4);mark('cinema-entrance');
   roam('LampCinema');battle('LampCinema');
   const desk=cinemaLetter(s);walk(desk,.511);assert.equal(deepSignal(s)?.id,'reelLetter');capture(s,'Cinema-letter');
   recoveredLetter=checkpoint(s);
   command('interact');menu('reel/restore');wait(43);assert.equal(crossWays(s)&12,12);mark('cinema-return');
   roam('Cutcloud');assert.equal(s.id,'Cutcloud');
 },inspect(s){
   if(s.id!=='LampCinema'||!s.fight.cutReel)return;
   mix.add(waterMusic(s));
   if(!shot.length)capture(s,'Cinema-frame');
   // Observe the projected frames even when this beat is not a safe place to obtain the wire fixture.
   shot.push([s.fight.cutReel.frame,s.fight.strokes?.length||0]);
   if(!shot.shadow&&s.fight.strokes?.some(q=>q.shadowPrint&&!q.cut&&q.t<q.wind)){
     shot.shadow=true;capture(s,'Cinema-shadow');genuine=checkpoint(s);
   }
   if(!cutProof){
     const wire=s.fight.strokes?.find(q=>q.filmWire&&!q.cut&&q.t<q.wind-.46);
     if(!wire||!s.fight.strokes.some(q=>q.shadowPrint&&q.filmFrame===wire.filmWire&&!q.cut))return;
     const mid=ahead(wire,wire.a,2.15);
     const start=ahead(mid,PI,1.825),end=ahead(mid,0,1.36);
     if(!clear(start,.65,s.id)||!lineFree(s.id,start,end,.6)||Math.abs(Math.sin(wire.a))<.395)return;
     const c=structuredClone(s);c.countdown=0;c.toast=null;
     Object.assign(c.p,start,{steps:2,a:0,vx:0,vy:0,kx:0,ky:0,charge:0,blink:0,swing:null,dodge:null,
       guard:0,dashCD:0,stun:0,buffer:[]});
     const snap=checkpoint(c);assert.ok(validCheckpoint(snap));
     cutProof={snap,turn:wire.filmWire};
     capture(c,'Cinema-wire');
   }

 }});
 assert.ok(v.bouts.find(b=>b.id==='LampCinema')?.won);
 assert.equal(v.j.s.tide.arc.reelStory,'restore');
 assert.ok(shot.some(([,n])=>n>0)&&new Set(shot.map(([k])=>k)).size>=2);
 assert.ok(mix.has('filmRise')&&mix.has('filmStill')&&mix.has('filmStorm'),JSON.stringify([...mix]));
 assert.ok(cutProof,'second-phase cut has a reachable rightward approach');
 const test=new Crossing(214,cutProof.snap,{},{});test.resume();
 assert.equal(test.s.panel?.type,'wake');test.press('accept');test.s.countdown=0;
 const reel=test.s.fight.cutReel,previous=reel.clipped;
 test.press('dash',0,'look');hold(test,26,{x:1,aim:0,intent:'look'});
 assert.equal(reel.clipped,previous+1);
 assert.ok(!test.s.fight.strokes.some(q=>q.shadowPrint&&q.filmFrame===cutProof.turn&&!q.cut));
 assert.ok(validCheckpoint(checkpoint(test.s)));
 assert.equal(v.images.length,2);assert.ok(v.images.every(([,p])=>validCheckpoint(p)));
 const live=naturalFilm(genuine);
 assert.ok(live.gap.note.live&&!live.gap.note.dash&&live.gap.end.hp===live.gap.start.hp);
 assert.ok(live.clipped.clipped.note.strip&&!live.clipped.clipped.note.shadow);
 assert.ok(live.clipped.clipped.note.enemy===live.clipped.start.enemy-49);
 for(const side of ['stay','restore']){
   const end=replayShowing(recoveredLetter,side).stops;
   assert.equal(end.arrived.where,reelExitCases[side].room);
   assert.equal(end.chose.open,side==='restore');
   assert.ok(!end.chose.paper&&end.found.paper&&end.returned.shelf);
 }
});
test('both floor rails come from a walkable gap even when the requested projection meets the rim or a pillar',()=>{
 const id='LampCinema';let seen=0;
 for(const p of [[-6,2],[3,-4],[1,5],[-3,-6],[4,5],[.2,-.8]].map(q=>local(id,q)).filter(p=>clear(p,.52,id))){
   for(const a of [0,PI*.5,.442,-.651])for(const flank of [-1,1]){
     const f=framePlan({id,p},ahead(p,a+.843,9.99),a,flank);
     if(!f)continue;
     seen++;
     assert.ok(clear(f.gap,.6,id)&&clear(f.near,.51,id)&&clear(f.far,.51,id)&&lineFree(id,f.near,f.far,.38));
     assert.ok(Math.abs(dist(f.near,f.far)-filmFrameSize.lip*2)<.0001);
   }
 }
 assert.ok(seen>20);
 const mesh=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const g=JSON.parse(mesh.subarray(20,20+mesh.readUInt32LE(12)));
 assert.ok(['CinemaFoldGate','CinemaFoldGateLeaf'].every(k=>g.nodes.filter(q=>q.name===k).length===1));
});
test('the theatre stores one result, and the two actual bridge approaches support their distinct receipts',()=>{
 const mesh=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const scene=JSON.parse(mesh.subarray(20,20+mesh.readUInt32LE(12)));
 for(const n of ['ReelWaitingBench','ReelReturnSpindleWheel','ReelDoubleLamp','ReelFoldedPair'])
   assert.equal(scene.nodes.filter(x=>x.name===n).length,1);
 for(const v of Object.values(reelExitCases)){
   assert.ok(clear(v.post,.53,v.room)&&dist(v.post,islands[v.room])>5.95);
   const path=creeks[v.room].find(q=>q.path.slug===v.edge);
   assert.ok(path&&path.to==='LampCinema');
 }
});
