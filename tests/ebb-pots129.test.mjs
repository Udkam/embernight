import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {potsRoom,potsProps,potsFloor,potsVolumes,jugDocks,tankDocks,fluidLine} from '../src/game/ebb/pots-layout.js';
import {mountPots} from '../src/game/ebb/pots-set.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {clear,areas,local} from '../src/game/land.js';
import {table,workSignal} from '../src/game/ebb/workshops.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {creeks} from '../src/game/ebb/delta.js';
const save=(id,s)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q));if(process.env.POTS_PROOF)writeFileSync(resolve(process.env.POTS_PROOF,id+'.json'),JSON.stringify(q));return q;
};
test('expanded hanging pots keep all three legacy focus points and put their physical bodies only on new ground',()=>{
 const q=areas[potsRoom];
 const ar=q.edge.reduce((a,p,i)=>{const z=q.edge[(i+1)%q.edge.length];return a+p.x*z.y-z.x*p.y;},0)*.5;
 assert.ok(ar>521&&ar<700);
 for(const [x,y,r] of potsProps){
  assert.ok(y-r>11.41);
  assert.ok(!clear(local(potsRoom,[x,y]),.38,potsRoom),'foot cannot intersect the physically hung tank');
  assert.ok(clear(local(potsRoom,[x*.5,y]),.42,potsRoom),'side access, not a new one-way pocket');
 }
 for(const p of [...jugDocks,...tankDocks])assert.ok(clear(local(potsRoom,[p.x,p.y]),.46,potsRoom));
 for(const {path:{points}} of creeks[potsRoom]){
  const [x,y]=points[0];assert.ok(clear({x,y},.46,potsRoom));
 }
 assert.ok(clear({x:q.x,y:q.y},.46,potsRoom),'same reset coordinate');
});
test('the actual real-workshop fill, pour, reset, reload and finish share one scalar from the old save format',()=>{
 let post=null,revealed=false;
 const r=passage({seed:214,order:[3],collect:false,finish:false,inspect(s){if(s.id==='Simmer'&&s.fight.strokes?.some(q=>q.shape==='saucer'&&q.leaves?.some(l=>l.index===2)&&q.veiled===0))revealed=true;},
  sideTrip({s,j,roam,battle,walk,wait,command}){
  roam(potsRoom);save('129-bench-before',s);
  const position=(k,near)=>{
   const q=(near?table(s).docks.toReversed():table(s).docks).find(d=>d.k===k);walk(q,.48);assert.equal(workSignal(s)?.k,k);
  };
  const use=(k,want,near=false)=>{position(k,near);command('interact');wait(22);assert.deepEqual(potsVolumes(s),want);};
  use(0,[5,0]);use(1,[2,3]);use(-1,[0,0]);use(0,[5,0]);use(1,[2,3]);use(2,[2,0]);use(1,[0,2]);save('129-real-two-small',s);
  const snap=checkpoint(s),q=new Crossing(s.seed,snap,{},{});q.resume();
  assert.deepEqual(potsVolumes(q.s),[0,2]);
  const turn=table(s).docks.toReversed().find(q=>q.k===0);walk(turn,.44);save('129-actual-dock-two-small',s);
  use(0,[5,2],true);use(1,[4,3],true);
  if(s.panel?.type==='talk')command('accept');wait(35);
  assert.equal(table(s),null);assert.equal(s.tide.arc.workshops.filter(id=>id===potsRoom).length,1);
  assert.ok(!s.tide.arc.inlays[potsRoom]&&!s.tide.arc.tries[potsRoom]);
  save('129-pots-complete',s);
  walk(local(potsRoom,[.57,15.52]),.45);save('129-south-bench',s);
  roam('Simmer',[creeks[potsRoom].find(p=>p.to==='Simmer')]);battle('Simmer');
  post=s.tide.arc.workshops.filter(id=>id===potsRoom).length;
 }});
 assert.equal(post,1);assert.ok(revealed,'original four-cup keepsake reveals second leaf without its old veil');assert.ok(r.bouts.some(q=>q.id==='Simmer'&&q.won));
});
test('physical gauge art follows true volumes, reduced motion jumps to settled level, and reset does not leave stale water',()=>{
 const bodies=[],depthGroup={add(x){bodies.push(x);}};
 const batch=()=>({cap(){},facet(){},line(){},ring(){},bake(){return {position:{y:0},visible:false};}});
 const draw=mountPots(areas[potsRoom],depthGroup,batch,{}),s={id:potsRoom,now:0,tide:{arc:{inlays:{}}}};
 const [large,a,b,c,d,e,little,f,g,h]=bodies;
 draw(s,{reduced:true});assert.ok(!large.visible&&!little.visible);
 s.tide.arc.inlays[potsRoom]=2;draw(s,{reduced:true});assert.ok(!large.visible&&little.visible&&f.visible&&g.visible&&!h.visible);
 assert.ok(Math.abs(little.position.y-1.73*fluidLine(2,3))<.0001);
 s.tide.arc.inlays[potsRoom]=22;draw(s,{reduced:true});assert.ok(large.visible&&a.visible&&e.visible&&g.visible);
 delete s.tide.arc.inlays[potsRoom];draw(s,{reduced:true});assert.ok(!large.visible&&!little.visible&&!f.visible);
 s.tide.arc.workshops=[potsRoom];draw(s,{reduced:true});assert.ok(large.visible&&little.visible&&d.visible&&!e.visible&&h.visible);
});
