import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {driftActions,driftAttack,driftHeight,roofHeight,deckPose,driftStory} from '../src/game/ebb/drift.js';
import {driftId,mooringId,driftPos,cables,axle,roofs,roofLocal,turtleLoad,unforcedRoll,driftGates} from '../src/game/ebb/drift-layout.js';
import {crossWays,crossings,creeks,finished,roadAllowed} from '../src/game/ebb/delta.js';
import {clear,local,lineFree,ahead,PI,dist,direction,pathAround,wrap,cos,sin} from '../src/game/land.js';
import {touchSlots,activeMoves} from '../src/game/tide/ribbon.js';
import {lureBoth} from './turtle-inertia-replay.mjs';
import {driftBeacon,driftEdgeLayout} from '../src/game/ebb/drift-guide.js';
import {dryRun} from './drift-beacon-replay.mjs';

const shape={seed:214,order:[3],slots:[0,1,2,3,4,5],rim:true,wharf:true,collect:false,finish:false,prepareReturn:true,counterplay:true};
const plot=(p)=>local(driftId,[p.x,p.y]);
const record=(s,name)=>{
 const cp=checkpoint(s);assert.ok(validCheckpoint(cp),name);
 if(process.env.DRIFT_PROOF)writeFileSync(resolve(process.env.DRIFT_PROOF,'20-'+name+'.json'),JSON.stringify(cp));
 return cp;
};
const tick=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
function controls(){
 const v=passage({...shape,stop:'DriftDeck-start'}),j=v.j,s=j.s;
 s.countdown=0;
 tick(j,36);
 assert.ok(s.fight?.drift&&s.enemies[0]?.model==='BackCityTurtle');
 return j;
}

test('true campaign input can stage the boat, fight both phases, reclaim the signed order once, and walk back',()=>{
 let sawRoof=false,lateCrest;
 const v=passage({...shape,snap:['wharf-crank','DriftDeck-start','DriftDeck-change','wharf-post'],
   inspect(s){
    if(s.id===driftId&&s.fight.drift?.phase===2&&s.fight.drift.floodMark>.858&&!sawRoof){
      sawRoof=true;lateCrest=record(s,'Roof-Flood-Native');
    }
   }});
 const {s}=v.j;
 assert.equal(s.id,'Sounding');assert.equal(s.tide.arc.driftRig,true);
 assert.equal(s.tide.arc.driftResult,'still');assert.equal(s.tide.arc.driftMail,true);
 assert.ok(s.done.DriftDeck&&s.done.WharfTrestle&&finished(s,mooringId));
 assert.ok(sawRoof&&v.bouts.find(q=>q.id===driftId)?.won);
 const pulse=dryRun(lateCrest);
 assert.equal(pulse.look.kind,'roof');
 assert.equal(pulse.stay.end[3],pulse.stay.start[3]-23);
 assert.equal(pulse.moved.end[3],pulse.moved.start[3]);
 assert.equal(roadAllowed(s,crossings.RoofLanding),false);
 assert.equal(roadAllowed(s,crossings.AxleLanding),false);
 const j=new Crossing(s.seed,record(s,'Wharf-Return'),{},{});j.resume();
 assert.ok(v.images.every(([name,p])=>{if(process.env.DRIFT_PROOF)writeFileSync(resolve(process.env.DRIFT_PROOF,'20-'+name+'.json'),JSON.stringify(p));return validCheckpoint(p);}));
 assert.equal(j.s.tide.arc.driftMail,true);
});

test('three physical posts release only on the loaded side; mobile keeps its lock button alongside untying',()=>{
 const j=controls(),s=j.s,q=s.fight.drift;
 for(const [i,c] of cables.entries()){
   const at=plot(c);
   Object.assign(s.p,at,{blink:3});
   assert.ok(clear(at,.43,s.id));
   Object.assign(q,{roll:.074*c.side,side:-c.side,tilt:1,cool:0});
   j.press('interact');assert.equal(q.cords,(1<<i)-1,'raised side cannot release rope');
   Object.assign(q,{roll:-.077*c.side,side:c.side,tilt:1,cool:0});
   assert.equal(driftActions(s).find(z=>z.n===i).on,true);
   const touch=touchSlots(s,{w:450,h:892,portrait:true,small:true},null);
   assert.ok(touch.some(t=>t.key==='interact'&&t.label==='松缆'));
   assert.ok(touch.some(t=>t.key==='lock'));
   assert.equal(activeMoves(s).filter(t=>t.key==='interact').at(0)?.label,'松缆');
   if(i===0)record(s,'Wharf-cord-ready');
   j.press('interact');
   assert.equal(q.cords,(1<<(i+1))-1);
 }
 assert.equal(q.axle,false);
 record(s,'Wharf-three-lamps');
});

test('roof refuge, float tilt and feet use one elevation; an uncovered street does not grant refuge',()=>{
 for(const roof of [true,false]){
   const j=controls(),s=j.s,q=s.fight.drift,b=s.fight,e=s.enemies[0];
   const spot=roof?plot(roofs[0]):plot({x:0,y:3.2});
   Object.assign(s.p,spot,{blink:0,shield:0,parryGlow:0,safeUntil:0});
   Object.assign(e,plot({x:1.3,y:-5.26}),{phase:2,gather:0,windCD:99,attack:null});
   assert.ok(clear(spot,.47,s.id));
   Object.assign(q,{phase:2,water:.651,floodMark:.04,roll:.021,lift:.19,side:1,tilt:1});
   b.special=55;
   const p=deckPose(s);
   const h=roofHeight(s,s.p);
   assert.ok(Math.abs(driftHeight(s,s.p)-(h+p.lift+(s.p.x-driftPos[0])*Math.tan(p.angle)))<1e-8);
   const before=s.p.hp;
   record(s,roof?'Roof-before':'Street-before');
   tick(j,8);
   assert.equal(s.p.hp,before-(roof?0:23));
   assert.equal(q.steps,1);
   record(s,roof?'Roof-safe':'Street-wash');
 }
});

test('the steeper support under feet is the exact rotated Sculta deck, with legacy checkpoints unchanged',()=>{
 const j=controls(),s=j.s,q=s.fight.drift;
 assert.ok(q.keel);
 for(const v of [-.121,0,.115]){
  q.roll=v;q.lift=.141;
  const angle=Math.atan(v),C=Math.cos(angle),S=Math.sin(angle);
  for(const r of roofs)for(const offset of [-3.11,-2.61,-2.11,0,2.16,2.62,3.14]){
   const x=r.x+offset, y=r.y+.67, h=roofLocal(x,y);
   const pos=local(driftId,[x*C-h*S,y]);
   assert.ok(Math.abs(driftHeight(s,pos)-(q.lift+x*S+h*C))<2e-6);
   delete q.keel;
   assert.ok(Math.abs(driftHeight(s,pos)-(q.lift+v*(pos.x-driftPos[0])+roofLocal(pos.x-driftPos[0],y)))<1e-8);
   q.keel=true;
  }
 }
});
test('standing under each heavy flank reverses measured free balance at the same tide, unlike legacy',()=>{
 const j=controls(),s=j.s,b=s.fight,q=b.drift,e=s.enemies[0];
 b.timer=0; assert.ok(q.keel);
 const set=(x,legacy=false)=>{
  Object.assign(q,{axle:false,roll:0,tilt:0,side:0});
  if(legacy)delete q.keel;else q.keel=true;
  e.x=driftPos[0]+x;
  for(let i=0;i<48;i++)driftAttack(s,1/120);
  return [q.roll,q.side];
 };
 const left=set(-7.02),right=set(7.02),old=set(7.02,true);
 assert.ok(left[0]>.03&&left[1]===-1&&right[0]<-.03&&right[1]===1);
 assert.deepEqual(old,[0,1]);
 assert.ok(turtleLoad(driftPos[0]-6)<0 && turtleLoad(driftPos[0]+6)>0);
 assert.ok(unforcedRoll(Math.PI*.532,.050)<=.126);
});

test('ordinary input lures the same live turtle to opposite seams at the same tide',()=>{
 const v=passage({...shape,stop:'DriftDeck-start'});
 const snap=checkpoint(v.j.s),saved=JSON.stringify(snap);
 const q=lureBoth(snap);
 assert.equal(JSON.stringify(snap),saved);
 assert.ok(q.concordant.length>2);
 for(const [a,b] of q.concordant){
  assert.equal(a.t,b.t);assert.equal(a.side,-1);assert.equal(b.side,1);
  assert.equal(a.tilt,0);assert.equal(b.tilt,0);
  assert.ok(a.roll-b.roll>.07 && b.x-a.x>10);
 }
});

test('the ordinary charged cut at the axle is mutually exclusive with the three lamp lines',()=>{
 const j=controls(),s=j.s,b=s.fight,q=b.drift,point=plot(axle);
 const e=s.enemies[0];Object.assign(e,plot({x:-4.71,y:-4.32}),{windCD:70,gather:0,stun:4,attack:null});
 const a=[0,PI*.25,PI*.5,PI,PI*1.5,PI*1.75].find(a=>{
   const from=ahead(point,a+PI,1.62);
   return clear(from,.72,s.id)&&lineFree(s.id,from,point,.37);
 });
 assert.notEqual(a,undefined);
 Object.assign(s.p,ahead(point,a+PI,1.62),{a,charge:0,blink:3,buffer:[],swing:null,focus:35});
 record(s,'Wharf-axle-ready');
 j.press('heavy',a,'look');tick(j,74,{heavy:true,aim:a,intent:'look'});tick(j,36,{aim:a,intent:'look'});
 assert.ok(q.axle,'real held heavy must reach the pivot');
 assert.equal(driftActions(s).filter(z=>z.id==='driftCord').length,0);
 record(s,'Wharf-axle-cut');
});

const toward=(s,z)=>{
 const a=direction(s.p,pathAround(s.id,s.p,z)[0]||z);
 return {x:cos(a),y:sin(a)};
};
function winWith(choice){
 const target=plot(axle),pivot=ahead(target,PI,1.62);
 let stage=0,started=0;
 return ({s,command})=>{
  const b=s.fight,q=b.drift,p=s.p;
  if(s.id!==driftId||!q||q.axle||q.cords===7)return;
  if(p.flasks&&p.hp<55&&!p.healCD&&!p.swing&&!p.buffer.some(k=>k.key==='heal'))command('heal');
  if(choice==='lights'){
    const posts=driftActions(s).filter(a=>a.id==='driftCord').sort((a,b)=>dist(a.pos,p)-dist(b.pos,p));
    const first=posts[0];if(!first)return;
    const d=dist(p,first.pos);
    if(first.on&&d<1.62){command('interact');return {};}
    if(d<1.1)return {};
    if(d>4.73&&p.steps&&!p.dashCD&&!p.dodge)command('dash');
    return toward(s,first.pos);
  }
  const time=b.timer;
  if(time<started||p.hp<=0){stage=0;started=0;}
  if(!stage){
    if(dist(p,pivot)>.399)return toward(s,pivot);
    const a=direction(p,target);
    if(Math.abs(wrap(p.a-a))>.178)return {x:.494*cos(a),y:.494*sin(a)};
    stage=1;started=time;command('heavy');return {heavy:true};
  }
  if(stage===1&&time<started+.645)return {heavy:true};
  if(stage===1){stage=2;return {};}
  if(stage===2&&time<started+1.45)return {};
  stage=0;return {};
 };
}

test('a short-window cue has the real roof and rope conditions; the edge never becomes a second hitbox',()=>{
 const j=controls(),s=j.s,q=s.fight.drift;
 Object.assign(q,{phase:1,side:-1,roll:.069,cool:0});
 Object.assign(s.p,plot({x:4.9,y:3.2}));
 const a=driftBeacon(s);assert.equal(a?.kind,'rope');
 assert.ok(driftActions(s).some(w=>w.on&&w.n===a.n));
 q.cool=.3;assert.equal(driftBeacon(s),null);
 q.cool=0;s.panel={type:'pause'};assert.equal(driftBeacon(s),null);s.panel=null;
 for(const [w,h,portrait] of [[482,1030,true],[1419,655,false],[1480,830,false]]){
   const L={w,h,portrait},p=[w*.45,h*.61];
   assert.equal(driftEdgeLayout(L,p,[w*.4,h*.43]),null);
   for(const v of [[-91,h*.34],[w+114,h*.68],[w*.389,-63],[w*.616,h+93]]){
     const edge=driftEdgeLayout(L,p,v);
     assert.ok(edge&&edge.x>=31-.00001&&edge.x<=w-31+.00001&&edge.y>=edge.box.y-.00001&&edge.y<=edge.box.y2+.00001);
     const z=[v[0]-p[0],v[1]-p[1]],u=[edge.x-p[0],edge.y-p[1]];
     assert.ok(Math.abs(u[0]*z[1]-u[1]*z[0])<1e-7);
   }
 }
 const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const glb=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 for(const k of ['DriftTideLead','DriftTideLeadLatch','DriftTideLeadVane'])assert.equal(glb.nodes.filter(x=>x.name===k).length,1);
});

test('ordinary controls earn both alternate outcomes, followed by real two-way travel and no opposite shortcut',()=>{
 for(const [choice,slug,bit] of [['lights','RoofLanding',driftGates.lights],['fast','AxleLanding',driftGates.fast]]){
   const title=passage({...shape,skirmish:winWith(choice),sideTrip({s,roam,mark}){
     assert.ok(finished(s,driftId));
     assert.equal(s.tide.arc.driftResult,choice);
     assert.equal(s.p.openRoutes,crossWays(s));
     assert.equal(crossWays(s)&(driftGates.lights|driftGates.fast),bit);
     record(s,'Wharf-'+choice+'-final');
     const road=crossings[slug];
     roam(road.street);
     for(const end of [road.end,road.street]){
       const edge=creeks[s.id].find(q=>q.path.slug===slug);
       assert.ok(edge&&roadAllowed(s,edge.path));roam(end,[edge]);assert.equal(s.id,end);
       mark('wharf-'+choice+'-'+end);
     }
   }});
   assert.equal(title.j.s.id,'Sounding');
   assert.ok(title.bouts.find(q=>q.id===driftId)?.won);
 }
});
