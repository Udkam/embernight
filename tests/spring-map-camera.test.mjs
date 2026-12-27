import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {gardenRoot} from '../src/game/ebb/delta.js';
import {rootReady} from '../src/game/ebb/nursery-way.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';

const won=JSON.parse(readFileSync(new URL('./ebb-dew89-fixture.json',import.meta.url),'utf8')).return;
const {points,nursery}=gardenRoot;
const approach=[[257.69,-136.91],[251.9,-134.32],[246.2,-132.02],points[0]];
const phone=390/844,wide=16/9;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function start(){
 // Drive the accepted old crossing with stick input. Only the camera sees
 // the spring flag. Never add it to a save or author a special bridge state.
 const j=walkTheater(replayTheater(won),approach);
 assert.ok(rootReady(j.s));
 return {j,s:{...j.s,spring:true}};
}
function view(s,ratio=wide,reduced=false,target=null){
 // Representative short-axis and long-axis framing before the final
 // theatre smoothing. Include the touch and desktop vertical margins.
 const tall=ratio<.928;
 const f=gardenView(s,ratio,{x:s.p.x,z:s.p.y-2,w:tall?18:Math.max(31,ratio*17),
  phi:tall?.88:.665,theta:0},target,reduced);
 return {...f,h:f.w/ratio,z:f.z+(tall?1.853:-.381)};
}
function project(p,v,[x,z,y]){
 const ax=Math.cos(v.theta),az=Math.sin(v.theta);
 return [.5+((x-v.x)*ax-(z-v.z)*az)/v.w,
  .5+(((x-v.x)*az+(z-v.z)*ax)*Math.sin(v.phi)-(y-p.floor-.675)*Math.cos(v.phi))/v.h];
}

test('walking off the high terrace eases into the bridge view before the first root',()=>{
 for(const ratio of [wide,phone])for(const reduced of [false,true]){
  const j=replayTheater(won),s={...j.s,spring:true};
  assert.ok(rootReady(s));
  let prev=view(s,ratio,reduced),peak=0;
  walkTheater(j,approach,()=>{
   const next=view(s,ratio,reduced);
   peak=Math.max(peak,distance(next,prev));
   prev=next;
  });
  assert.ok(peak<.25,'one-step approach displacement '+peak);
 }
});

test('the next sloping bank clears the toolbar in both directions, with a later reveal on a reduced phone',()=>{
 const {j,s}=start(),p=s.p;
 for(const [path,landing,turn,near]of [
  [points.slice(1),nursery.points.at(-1),points[3],points[5]],
  [points.toReversed().slice(1),nursery.points[0],points[4],points[3]]
 ]){
  for(const point of path){
   walkTheater(j,[point],()=>view(s));
   if(point!==turn&&point!==near)continue;
   for(const ratio of [wide,21/9,phone])for(const reduced of [false,true]){
    const v=view(s,ratio,reduced);
    const [u,w]=project(p,v,[p.x,p.y,p.floor]);
    assert.ok(u>.21&&u<.79&&w>.25&&w<.73);
    // Reduced motion follows the feet without swinging toward either end.
    if(point===turn&&ratio===phone&&reduced)continue;
    const [x,y]=project(p,v,landing);
    assert.ok(x>.045&&x<.96&&y>.18&&y<.81,'landing '+[ratio,reduced,x,y]);
   }
  }
  assert.ok(Math.abs(p.floor-landing[2])<.02);
  assert.ok(validCheckpoint(checkpoint(j.s)));
 }
});

test('reversing takes several accepted steps, and neither aim nor extra draws advance the camera',()=>{
 for(const ratio of [wide,phone]){
  const {j,s}=start(),p=s.p;
  walkTheater(j,points.slice(1,4),()=>view(s,ratio));
  let prev=view(s,ratio);
  assert.ok(prev.x>p.x+2);
  const before=structuredClone(j.s);
  for(let k=0;k<10;k++)assert.deepEqual(view(s,ratio),prev);
  assert.deepEqual(j.s,before);
  const beginning=p.walk;
  let paused=false,peak=0;
  walkTheater(j,[points[2]],()=>{
   const next=view(s,ratio);
   peak=Math.max(peak,distance(next,prev));
   if(p.walk-beginning<.8)assert.ok(next.x>p.x);
   if(!paused&&p.walk-beginning>.8){
    const feet=p.walk;
    for(let i=0;i<17;i++){
     j.step({aim:Math.PI/2});
     assert.deepEqual(view(s,ratio),next);
    }
    assert.equal(p.walk,feet);paused=true;
   }
   prev=next;
  });
  assert.ok(paused&&prev.x<p.x-1.4,'the uphill lead was never recovered');
  assert.ok(peak<.42,'one-step target displacement '+peak);
 }
});

test('a detached view cannot carry a stale turn to a new approach or a different player',()=>{
 const {j,s}=start();
 walkTheater(j,points.slice(1,4));
 const p={...s.p},q={...s,p},old=view(q);
 const reverse={...s.p,drift:p.drift+Math.PI};
 const fresh=view({...s,p:{...reverse}});
 assert.ok(old.x>p.x&&fresh.x<p.x);
 assert.deepEqual(view(q,phone,true),view({...q,p:reverse},phone,true));
 Object.assign(p,{x:227,y:-91,floor:0});view(q);
 Object.assign(p,reverse);
 assert.deepEqual(view(q),fresh);
});

test('ordinary and unearned views retain their framing, and combat owns its three-quarter shot',()=>{
 const {j,s}=start();
 walkTheater(j,points.slice(1,4));
 const ordinary=view(j.s);
 const locked={...s,tide:{...s.tide,ledger:{...s.tide.ledger,undertowAurora:'lost'}}};
 assert.deepEqual(view(locked),ordinary);
 assert.notDeepEqual(view(s),ordinary);
 assert.deepEqual(view(j.s),ordinary);
 const duel={...s,fight:{id:'Aurora'}},target={model:'Orchardist',x:s.p.x+1,y:s.p.y};
 for(const ratio of [wide,phone]){
  assert.equal(view(duel,ratio,false,target).theta,-.601);
  assert.equal(view(duel,ratio,true,target).theta,0);
  assert.equal(view({...duel,spring:false},ratio,false,target).theta,0);
 }
});
