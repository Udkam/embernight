import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {crossings,creeks,roadAllowed,crossWays,routeTo} from '../src/game/ebb/delta.js';
import {spillSlug,spillGate,spillEnd,spillFold,mountSpillMouth} from '../src/game/ebb/warm-tail.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {areas,inside,tideLand} from '../src/game/land.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {potsRoom,potsVolumes} from '../src/game/ebb/pots-layout.js';
import {table,workSignal} from '../src/game/ebb/workshops.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
const way=crossings[spillSlug],path=way.points.map(([x,y])=>({x,y}));
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const length=points=>points.reduce((s,[x,y],i)=>s+(i?Math.hypot(x-points[i-1][0],y-points[i-1][1]):0),0);
const save=(n,s)=>{const c=checkpoint(s);assert.ok(validCheckpoint(c));if(process.env.SPILL_PROOF)writeFileSync(resolve(process.env.SPILL_PROOF,n+'.json'),JSON.stringify(c));return c;};
test('both old facts are required and the cut is a substantial, currently-fault-safe physical return',()=>{
 const state=(pots,wither)=>({tide:{arc:{workshops:pots?[potsRoom]:[]},ledger:{undertowWither:wither?'won':'held'}}});
 for(const [pots,wither,want] of [[false,false,false],[true,false,false],[false,true,false],[true,true,true]]){
  const s=state(pots,wither);
  assert.equal(roadAllowed(s,way),want);
  const p={...path[2],floor:-1.4,openRoutes:crossWays(s)};
  assert.equal(tideLand.support(p,.47,p),want);
 }
 const c=routeTo(potsRoom,spillEnd,state(false,true)),o=routeTo(potsRoom,spillEnd,state(true,true));
 assert.equal(o.length,1);assert.equal(o[0].path.slug,spillSlug);assert.equal(c.length,2);
 assert.ok(length(way.points)<c.reduce((n,r)=>n+length(r.path.points),0)*.78);
 const deck=way.winter,profile=(x,y)=>gradeProfile(deck,x,y),faces=[];
 spillFold({facet(p){faces.push(p);}},deck,profile);
 assert.ok(faces.length>37);
 for(const face of faces)for(let v=1;v<face.length-1;v++){
  for(let i=0;i<=11;i++)for(let j=0;j<=11-i;j++){
   const a=i/11,b=j/11,f=k=>face[0][k]*(1-a-b)+face[v][k]*a+face[v+1][k]*b;
   const p={x:f(0),y:f(2)},q=profile(p.x,p.y);
   if(f(1)>q.floor+.08)assert.ok(q.edge<.035&&!inside(areas[potsRoom],p,.06)&&!inside(areas[spillEnd],p,.06),'bank crosses a walkable facet');
  }
 }
 const mk=()=>({facet(){},bake(){return {visible:false};}});
 for(const id of [potsRoom,spillEnd]){
  const meshes=[];
  const draw=mountSpillMouth(areas[id],{add(...x){meshes.push(...x);}},mk,{},way,s=>roadAllowed(s,way));
  draw(state(true,false));assert.equal(meshes[1].visible,true);
  draw(state(true,true));assert.equal(meshes[1].visible,false);
 }
});
test('real workshops keep the detour while shut, then stream both ways and reload the same height',()=>{
 const out=passage({seed:214,order:[3],finish:false,collect:false,sideTrip({s,j,battle,roam,walk,wait,command}){
  battle(spillEnd);roam(potsRoom);
  const stepTo=q=>{
   const p=s.p,dx=q.x-p.x,dy=q.y-p.y,n=Math.hypot(dx,dy);
   if(n<.43)return false;j.step({x:dx/n,y:dy/n});return true;
  };
  const leg=(q)=>{for(let i=0;i<1080;i++)if(!stepTo(q))return;throw Error('leg blocked '+JSON.stringify([q,s.id,s.p.x,s.p.y,s.p.floor]));};
  leg(path[0]);save('130-mouth-closed',s);
  for(let i=0;i<240;i++)stepTo(path[2]);assert.equal(s.id,potsRoom);assert.equal(s.p.floor,0);assert.ok(d(s.p,path[2])>7.32);
  roam(spillEnd);assert.equal(s.id,spillEnd);roam(potsRoom);
  assert.equal(roadAllowed(s,way),false,'old detour never implicitly releases route');
  assert.match(nightPassage(s,spillEnd).line,/悬壶泉.*四合.*晒茶坪/);
  for(const [i,k] of [0,1,2,1,0,1].entries()){
   const q=table(s).docks.find(a=>a.k===k);walk(q,.43);
   assert.equal(workSignal(s)?.k,k);
   if(i===5)save('130-before-last-pour',s);
   command('interact');wait(32);
  }
  assert.deepEqual(potsVolumes(s),[4,3]);
  if(s.panel)command('accept');wait(37);
  assert.ok(roadAllowed(s,way));assert.ok(s.p.openRoutes&spillGate);
  assert.equal(nightPassage(s,spillEnd).tag,'走四合低渠');
  leg(path[0]);save('130-mouth-open',s);
  for(const [i,q] of path.entries()){
   leg(q);
   if(i===2){
    assert.ok(s.p.floor<-1.3);
    const doc=save('130-water-cut-current-height',s);const r=new Crossing(doc.state.seed,doc,{},{});r.resume();
    assert.ok(Math.abs(s.p.floor-r.s.p.floor)<.014&&d(s.p,r.s.p)<.01&&roadAllowed(r.s,way));
   }
  }
  leg(areas[spillEnd]);assert.equal(s.id,spillEnd);assert.equal(s.p.floor,0);
  for(const q of path.toReversed())leg(q);
  leg(areas[potsRoom]);assert.equal(s.id,potsRoom);assert.equal(s.p.floor,0);
  assert.equal(s.tide.arc.workshops.filter(x=>x===potsRoom).length,1);
 }});
 assert.ok(out.bouts.some(b=>b.id===spillEnd&&b.won));
});
