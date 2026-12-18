import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossWays,crossings} from '../src/game/ebb/delta.js';
import {kilnSupport} from '../src/game/tide/ground.js';
import {deepSignal,deepGuide} from '../src/game/ebb/passage.js';
import {allowDraft,draftDoor,draftLever,draftPhase,draftSignal,kilnDraftGate,kilnReturn} from '../src/game/ebb/kiln-spine.js';
import {move,dist,tideLand} from '../src/game/land.js';

function walk(p,go,max=640){
 for(let n=0;n<max;n++){
  const dx=go.x-p.x,dy=go.y-p.y,d=Math.hypot(dx,dy);if(d<.093)return true;
  move(p,dx/d*.087,dy/d*.087);
 }
 return false;
}
const foot=(q,opened)=>({x:q.x,y:q.y,floor:q.h,r:.377,bridge:'ns',openRoutes:opened?kilnDraftGate:0});
const boot=()=>passage({seed:214,route:'turn',order:[2],slots:[0,1,2,3],finish:false,
 collect:false,prepareReturn:false,stop:'Flue-won',snap:['Flue-won']}).images.find(([n])=>n==='Flue-won')?.[1];
test('the closed pressure leaf is a real barrier in either direction and a walkable new ramp when lifted',()=>{
 const a=foot(kilnReturn[0],false),z=foot(kilnReturn.at(-1),false);
 assert.equal(walk(a,kilnReturn[2],260),false);
 assert.equal(walk(z,kilnReturn.at(-2)),true);
 for(const t of kilnReturn.slice(2,-2).reverse())assert.ok(walk(z,t),JSON.stringify({t,z}));
 assert.equal(walk(z,kilnReturn[0],220),false);
 assert.ok(a.x<draftDoor.x-.12&&z.x>draftDoor.x+.12);
 a.openRoutes=z.openRoutes=kilnDraftGate;
 for(const t of kilnReturn.slice(1))assert.ok(walk(a,t),JSON.stringify({t,a}));
 for(const t of kilnReturn.slice(0,-1).reverse())assert.ok(walk(z,t),JSON.stringify({t,z}));
 assert.ok(Math.abs(a.floor-1.61)<.05&&Math.abs(z.floor+.90)<.06);
 assert.ok(walk(a,{x:431.65,y:57.99}));
 assert.equal(kilnSupport(a,.04)?.lane,'through');
});
test('large low loading lane is connected to the same side room, not a float or a shortcut to the boss',()=>{
 const q=crossings.BiscuitToFlue.kiln,p=foot(q.yard[0],false);
 const a={...q.yard[1],x:q.yard[1].x+1.032,y:q.yard[1].y-1.15};
 assert.ok(tideLand.support({x:a.x,y:a.y},.37,{...p,floor:a.h}));
 for(const t of q.yard.slice(1))assert.ok(walk(p,t));
 assert.ok(p.floor<-.91&&tideLand.site(p)==null);
 assert.ok(walk(p,q.cold[2]));assert.equal(kilnSupport(p).lane,'cold');
 assert.equal(draftSignal({tide:{arc:{}},p,id:'Biscuit'},true),null);
});
test('a pin back to the clay rooms retraces the drying yard instead of visiting the Ox',()=>{
 const old=boot(),q=crossings.BiscuitToFlue.kiln.yard[2];
 assert.ok(validCheckpoint(old));
 const s=structuredClone(old.state);
 Object.assign(s.p,{x:q.x,y:q.y,floor:q.h});s.id='Biscuit';s.fight=null;s.cut=null;
 for(const target of ['Silt','Spin','Biscuit','Flue']){
   s.pin=target;const guide=deepGuide(s);
   assert.equal(guide.to,target==='Flue'?'Flue':'Biscuit');
   assert.ok(guide.pos.floor<0);
 }
});
test('real high-wheel interaction requires the won kiln, survives early checkpoint, and mechanically opens only after its lift beat',()=>{
 const old=boot();assert.ok(validCheckpoint(old));
 const at=structuredClone(old.state);
 const z=kilnSupport(draftLever,.03,null);assert.equal(z.lane,'draft');
 Object.assign(at.p,draftLever,{floor:z.floor});
 assert.equal(draftSignal(at,false),null);
 const j=new Crossing(214,checkpoint(at),{});j.resume();
 assert.ok(draftSignal(j.s,true)&&deepSignal(j.s).id==='kilnDraft');
 j.press('interact');assert.ok(j.s.tide.arc.kilnDraftAt>=0&&!allowDraft(j.s));
 let t=checkpoint(j.s);assert.ok(validCheckpoint(t));
 const prior=new Crossing(214,t,{});prior.resume();
 assert.equal(draftPhase(prior.s),0);assert.ok(!(crossWays(prior.s)&kilnDraftGate));
 for(let i=0;i<115;i++)prior.step({});
 assert.equal(draftPhase(prior.s),1);
 assert.ok(crossWays(prior.s)&kilnDraftGate);
 assert.equal(draftSignal(prior.s,true),null);
 t=checkpoint(prior.s);assert.ok(validCheckpoint(t));
 const undone=structuredClone(t.state);
 delete undone.tide.ledger.undertowFlue;assert.equal(validCheckpoint(checkpoint(undone)),false);
});
