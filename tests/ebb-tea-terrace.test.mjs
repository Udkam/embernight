import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {Object3D} from '../src/vendor/three.min.js';
import {teaReplay} from './ebb-tea-excursion.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {crossings,finished,roadAllowed} from '../src/game/ebb/delta.js';
import {tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {teaSignal,teaBasket} from '../src/game/ebb/tea-service.js';
import {teaFrame} from '../src/game/ebb/tea-frame.js';
import {mountSpring} from '../src/game/ebb/tea-well.js';
import {springVault,springPour,scouredStones,teaEmbankment} from '../src/game/ebb/tea-court.js';
import {hillside} from '../src/game/ebb/tea-earth.js';
import {growingGround} from '../src/game/ebb/tea-hill.js';
import {coldWall} from '../src/game/ebb/tea-cellar.js';

const fixture=process.env.EAVES_FIXTURE,recorded={skip:!fixture},inputs=new Map();
function resume(cp){
 const j=new Crossing(cp.state.seed,cp,{},{});
 j.resume();
 return j;
}
function wait(j,n,input={}){
 for(let t=0;t<n;t++)j.step(input);
}
function walk(j,x,y){
 const p=j.s.p;
 for(let t=0;t<471;t++){
  const d=Math.hypot(x-p.x,y-p.y);
  if(d<.105)return;
  j.step({x:(x-p.x)/d,y:(y-p.y)/d});
 }
 assert.fail(JSON.stringify({x,y,at:[p.x,p.y,j.s.id]}));
}
function play(route='basket',stop,visit){
 if(!inputs.has(route))inputs.set(route,teaReplay(route));
 const {source,tape,marks}=inputs.get(route);
 const j=resume(JSON.parse(readFileSync(resolve(fixture,source),'utf8')));
 if(stop)assert.ok(marks[stop],stop);
 const at=new Map();
 for(const [key,i] of Object.entries(marks))at.set(i,[...at.get(i)||[],key]);
 for(const [i,row] of tape.entries()){
  if(typeof row==='string')j.press(row);
  else{
   const [n,x,y,keys]=row;
   wait(j,n,{x,y,light:!!(keys&1),heavy:!!(keys&2),guard:!!(keys&4)});
  }
  for(const key of at.get(i+1)||[]){
   visit?.(j.s,key);
   if(key===stop)return j;
  }
 }
 return j;
}
test('the tea rows, workbench and spring keep their blocked cores and the two tidal passages are independently gated',()=>{
 const contact=(x,y,floor=0,openRoutes=0)=>{
  const p={x,y,floor,openRoutes};
  return tideLand.support(p,.377,p)?p.floor:null;
 };
 for(const [x,y] of [[399.25,99.34],[371.61,120.04],[431.48,128.53]])assert.equal(contact(x,y),null);
 assert.equal(contact(399.27,94.73,2.04),2.04);
 assert.equal(contact(400,129,-1.4),null);
 assert.equal(contact(372.23,161.88),null);
});
test('the landed spill, vault cheeks, cellar and retaining wall clear a walking body on the real survey',()=>{
 const hill=hillside();
 const builders=[b=>hill.paint(b),b=>growingGround(b,hill),b=>coldWall(b,crossings.PotWarmTail.winter),
  springVault,springPour,scouredStones,teaEmbankment];
 for(const draw of builders){
  let visible=0;
  function measure(x,h,y){
   assert.ok(Number.isFinite(x+h+y));
   const p={x,y,floor:Math.abs(h)<.5?0:h,openRoutes:2**24-1};
   if(!tideLand.support(p,.377,p))return;
   visible++;
   assert.ok(h-p.floor<.104,JSON.stringify([draw.name,x,h,y,p.floor]));
  }
  draw({facet(a){
   for(const v of a)measure(...v);
   measure(...a[0].map((_,i)=>a.reduce((sum,v)=>sum+v[i],0)/a.length));
   if(draw===springVault||draw===springPour)for(let i=0;i<a.length;i++){
    const v=a[i],u=a[(i+1)%a.length];
    measure(...v.map((x,k)=>(x+u[k])*.5));
   }
  }});
  assert.ok(visible,draw.name);
 }
});

test('normal inputs from both old arrivals reach the Brewer via ridge, cellar and dry bypass, with or without tea',recorded,()=>{
 for(const route of ['winter','harvest','basket','four']){
  const j=play(route,null,(s,key)=>{
   assert.ok(validCheckpoint(checkpoint(s)),route+' '+key);
   if(key==='low'){
    assert.ok(roadAllowed(s,crossings.PotWarmTail));
    assert.ok(s.p.floor< -1.21);
   }
   if(key==='highShore'){
    assert.ok(roadAllowed(s,crossings.AxleLanding));
    assert.ok(s.p.floor>.5);
   }
   if(key==='brow'||key==='heap'||key==='brew'||key==='westLeaf'){
    const q=resume(checkpoint(s)).s;
    assert.deepEqual([q.p.x,q.p.y,q.p.floor],[s.p.x,s.p.y,s.p.floor]);
    assert.equal(teaBasket(q),undefined);
    assert.notEqual(q.toast?.msg,s.toast?.msg);
   }
   if(key==='spreading')assert.ok(teaBasket(s).spread>0&&teaBasket(s).spread<1);
   if(key==='infused')assert.ok(teaBasket(s).cured&&!teaBasket(s).steep);
  });
  assert.equal(finished(j.s,'Wither'),route!=='basket');
  assert.equal(finished(j.s,'TwinPots'),route==='harvest'||route==='four');
  assert.ok(finished(j.s,'Simmer'));
  if(route==='winter'||route==='harvest')assert.equal(teaBasket(j.s),undefined);
 }
});
test('the left board accepts a south-to-north sweep, waiting will not dry leaves and a raw basket cannot serve tea',recorded,()=>{
 const j=play('basket','bench'),s=j.s;
 walk(j,373.51,121.54);j.press('interact');
 wait(j,250);
 assert.equal(teaBasket(s).dir,-1);
 assert.equal(teaBasket(s).spread,0);
 walk(j,373.34,118.3);
 assert.ok(teaBasket(s).cured);
 const raw=play('basket','bench');
 for(const p of [[374.66,122.11],[376.13,125.2],[378.28,135.67],[387.81,140.09],[388.1,144.21]])walk(raw,...p);
 assert.equal(raw.s.id,'Simmer');
 assert.ok(teaBasket(raw.s).fresh);
 assert.equal(teaSignal(raw.s),undefined);
 assert.notEqual(deepSignal(raw.s)?.id,'teaWork');
});
test('missing either heat costs no health or money; pause freezes the kettle, retry and walking out end cleanly',recorded,()=>{
 const j=play('basket','brew'),s=j.s,b=teaBasket(s);
 const before=[s.cash,s.p.hp,s.tide.arc.workshops.length];
 const origin=s.now;
 j.press('pause');wait(j,300);
 assert.equal(s.now,origin);
 assert.ok(b.steep&&!teaSignal(s));
 j.press('pause');wait(j,500);
 assert.equal(b.steep,null);
 assert.equal(teaSignal(s)?.id,'teaWork');
 j.press('interact');
 assert.equal(b.brews,2);
 walk(j,401,144.7);
 assert.equal(b.steep,null);
 assert.deepEqual([s.cash,s.p.hp,s.tide.arc.workshops.length],before);
 const east=play('basket','catch');
 wait(east,310);
 assert.ok(!teaBasket(east.s).steep);
 assert.match(east.s.toast.msg,/西边/);
});
test('knocking while the leaves float still starts the actual contest and retires the rehearsal',recorded,()=>{
 const j=play('basket','brew'),s=j.s;
 walk(j,380.13,143.1);
 assert.equal(deepSignal(s)?.id,'challenge');
 j.press('interact');
 const i=s.panel.items.findIndex(q=>q.key==='contest');
 assert.ok(i>=0);j.press('#'+i);j.step({});
 assert.equal(s.fight?.key,'undertowSimmer');
 assert.equal(teaBasket(s).steep,null);
 assert.equal(teaSignal(s),undefined);
 const frame={x:380,z:143,w:36,phi:.763};
 assert.equal(teaFrame(s,390/844,frame),frame);
});
test('the four-cup workshop changes both rehearsal rings in the narrow view; the kettle tilts only during the pour',recorded,()=>{
 const meshes={};
 const serve=mountSpring(name=>meshes[name]=new Object3D(),{material:()=>({uniforms:{}})});
 for(const mode of ['basket','four']){
  const gift=mode==='four';
  play(mode,'infused',(s,key)=>{
   if(!['brew','eastLeaf','catch','infused'].includes(key))return;
   const {steep}=teaBasket(s);
   serve(s,{reduced:false});
   assert.equal(meshes.FourCups.visible,gift);
   assert.equal(meshes.BrewingLeaf0.visible,key==='brew'||key==='eastLeaf');
   assert.equal(meshes.BrewingLeaf1.visible,key==='catch'||gift&&!!steep);
   assert.equal(meshes.TeaFromSpout.visible,key==='brew');
   if(key==='brew'){
    assert.ok(meshes.CopperBrewer.rotation.z>.1);
    const frame=teaFrame(s,390/844,{x:s.p.x,z:s.p.y,w:17.9,phi:.714});
    for(const leaf of steep.leaves){
     assert.equal(leaf.r,gift?3.116:2.692);
     assert.ok(Math.abs(frame.x-leaf.x)+leaf.r<frame.w/2);
    }
    serve(s,{reduced:true});
    assert.equal(meshes.CopperBrewer.rotation.z,0);
   }
  });
 }
});
