import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {driftActions,driftHeight,roofHeight,deckPose,driftStory} from '../src/game/ebb/drift.js';
import {driftId,mooringId,driftPos,cables,axle,roofs,driftGates} from '../src/game/ebb/drift-layout.js';
import {crossWays,crossings,creeks,finished,roadAllowed} from '../src/game/ebb/delta.js';
import {clear,local,lineFree,ahead,PI,dist,direction,pathAround,wrap,cos,sin} from '../src/game/land.js';
import {touchSlots,activeMoves} from '../src/game/tide/ribbon.js';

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
 let sawRoof=false;
 const v=passage({...shape,snap:['wharf-crank','DriftDeck-start','DriftDeck-change','wharf-post'],
   inspect(s){
    if(s.id===driftId&&s.fight.drift?.phase===2&&s.fight.drift.floodMark>.858&&!sawRoof){
      sawRoof=true;record(s,'Roof-Flood-Native');
    }
   }});
 const {s}=v.j;
 assert.equal(s.id,'Sounding');assert.equal(s.tide.arc.driftRig,true);
 assert.equal(s.tide.arc.driftResult,'still');assert.equal(s.tide.arc.driftMail,true);
 assert.ok(s.done.DriftDeck&&s.done.WharfTrestle&&finished(s,mooringId));
 assert.ok(sawRoof&&v.bouts.find(q=>q.id===driftId)?.won);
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
